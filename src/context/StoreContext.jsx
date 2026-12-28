import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { apiRequest, getToken, setToken } from '../utils/api.js';
import { FLAT_SHIPPING_FEE, PROMO_CODES, SHIPPING_THRESHOLD } from '../utils/format.js';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const CART_KEY = 'rovaan_cart_v2';
const WISHLIST_KEY = 'rovaan_wishlist_v2';
const PROMO_KEY = 'rovaan_promo_v2';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [cart, setCart] = useState(() => readJSON(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => readJSON(WISHLIST_KEY, []));
  const [promoCode, setPromoCode] = useState(() => readJSON(PROMO_KEY, null));

  const [user, setUser] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminProducts, setAdminProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminLoaded, setAdminLoaded] = useState(false);
  const [adminError, setAdminError] = useState('');

  // Persist cart/wishlist/promo locally (keeps guest cart/wishlist working seamlessly)
  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
    // Sync authenticated customer cart to MongoDB (productId + qty only)
    if (authReady && user?.role === 'customer' && getToken('customer')) {
      apiRequest('/users/cart', {
        method: 'PATCH',
        role: 'customer',
        body: { items: cart.map(({ productId, qty }) => ({ productId, qty })) },
      }).catch(() => {});
    }
  }, [cart, user?.id, authReady]);
  useEffect(() => {
    try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist)); } catch {}
    // Sync authenticated customer wishlist to MongoDB
    if (authReady && user?.role === 'customer' && getToken('customer')) {
      apiRequest('/users/wishlist', {
        method: 'PATCH',
        role: 'customer',
        body: { productIds: wishlist },
      }).catch(() => {});
    }
  }, [wishlist, user?.id, authReady]);
  useEffect(() => {
    try { localStorage.setItem(PROMO_KEY, JSON.stringify(promoCode)); } catch {}
  }, [promoCode]);

  // Load public catalog
  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');
    try {
      const data = await apiRequest('/products');
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setProductsError(err.message || 'Unable to load products from the server.');
      // Do NOT silently display fake/demo fallback products when the database is unavailable
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Load admin data
  const refreshAdminData = useCallback(async () => {
    if (!getToken('admin')) return;
    setAdminLoading(true);
    setAdminError('');
    try {
      const [prods, ords, custs] = await Promise.all([
        apiRequest('/products/admin/all', { role: 'admin' }),
        apiRequest('/orders', { role: 'admin' }),
        apiRequest('/users/customers', { role: 'admin' }),
      ]);
      setAdminProducts(prods || []);
      setAdminOrders(ords || []);
      setCustomers(custs || []);
      setAdminLoaded(true);
      // Keep public list in sync as well
      setProducts((prods || []).filter((p) => p.isActive !== false));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setToken('admin', null);
        setAdminUser(null);
      } else {
        setAdminError(err.message || 'Unable to load admin data.');
      }
    } finally {
      setAdminLoading(false);
    }
  }, []);

  // Load customer orders
  const refreshMyOrders = useCallback(async () => {
    if (!getToken('customer')) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const data = await apiRequest('/orders/my', { role: 'customer' });
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setToken('customer', null);
        setUser(null);
        setOrders([]);
      } else {
        setOrdersError(err.message || 'Unable to load your orders.');
      }
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Bootstrap products & verify existing JWT tokens
  useEffect(() => {
    refreshProducts();

    (async () => {
      const tasks = [];

      if (getToken('customer')) {
        tasks.push(
          apiRequest('/auth/me', { role: 'customer' })
            .then(async (res) => {
              if (res?.user?.role === 'customer') {
                setUser(res.user);
                // Merge any guest localStorage cart/wishlist into MongoDB and hydrate from DB
                try {
                  const merged = await apiRequest('/users/cart-wishlist/merge', {
                    method: 'POST',
                    role: 'customer',
                    body: {
                      cart: readJSON(CART_KEY, []).map(({ productId, qty }) => ({ productId, qty })),
                      wishlist: readJSON(WISHLIST_KEY, []),
                    },
                  });
                  if (Array.isArray(merged?.cart)) setCart(merged.cart);
                  if (Array.isArray(merged?.wishlist)) setWishlist(merged.wishlist);
                } catch {
                  // keep current local state if merge temporarily fails
                }
                return refreshMyOrders();
              }
              setToken('customer', null);
            })
            .catch(() => {
              setToken('customer', null);
              setUser(null);
            })
        );
      }

      if (getToken('admin')) {
        tasks.push(
          apiRequest('/auth/me', { role: 'admin' })
            .then((res) => {
              if (res?.user?.role === 'admin') {
                setAdminUser(res.user);
                return refreshAdminData();
              }
              setToken('admin', null);
            })
            .catch(() => {
              setToken('admin', null);
              setAdminUser(null);
            })
        );
      }

      await Promise.allSettled(tasks);
      setAuthReady(true);
    })();
  }, [refreshProducts, refreshMyOrders, refreshAdminData]);

  // Cart helpers
  const getCartQty = useCallback(
    (productId) => cart.find((item) => item.productId === productId)?.qty || 0,
    [cart]
  );

  const addToCart = useCallback(
    (productId, qty = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: 'Product not found.' };
      if (product.stock <= 0) return { ok: false, error: `${product.name} is currently out of stock.` };
      const parsedQty = Math.max(1, Math.floor(Number(qty) || 1));

      let result = { ok: true, message: `Added ${product.name} to bag.` };
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        const nextQty = (existing?.qty || 0) + parsedQty;
        if (nextQty > product.stock) {
          result = {
            ok: false,
            error: `Only ${product.stock} bottle${product.stock === 1 ? '' : 's'} of ${product.name} available.`,
          };
          return prev;
        }
        if (existing) {
          return prev.map((item) =>
            item.productId === productId ? { ...item, qty: nextQty } : item
          );
        }
        return [...prev, { productId, qty: parsedQty }];
      });
      return result;
    },
    [products]
  );

  const updateCartQty = useCallback(
    (productId, qty) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: 'Product not found.' };
      const nextQty = Math.floor(Number(qty));
      if (Number.isNaN(nextQty)) return { ok: false, error: 'Invalid quantity.' };
      if (nextQty <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return { ok: true, removed: true };
      }
      if (nextQty > product.stock) {
        return {
          ok: false,
          error: `Maximum available stock is ${product.stock} bottle${product.stock === 1 ? '' : 's'}.`,
        };
      }
      setCart((prev) => {
        const exists = prev.some((item) => item.productId === productId);
        if (exists) {
          return prev.map((item) => (item.productId === productId ? { ...item, qty: nextQty } : item));
        }
        return [...prev, { productId, qty: nextQty }];
      });
      return { ok: true };
    },
    [products]
  );

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
  }, []);

  const cartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          return product ? { ...item, product, lineTotal: product.price * item.qty } : null;
        })
        .filter(Boolean),
    [cart, products]
  );

  const cartCount = useMemo(() => cartItems.reduce((sum, i) => sum + i.qty, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((sum, i) => sum + i.lineTotal, 0), [cartItems]);

  const discount = useMemo(() => {
    if (!promoCode || subtotal <= 0) return 0;
    const rule = PROMO_CODES[promoCode];
    if (!rule) return 0;
    return rule.type === 'percent'
      ? Math.round((subtotal * rule.value) / 100)
      : Math.min(subtotal, rule.value);
  }, [promoCode, subtotal]);

  const shippingFee = useMemo(() => {
    if (subtotal <= 0) return 0;
    return subtotal >= SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  }, [subtotal]);

  const total = useMemo(() => Math.max(0, subtotal - discount + shippingFee), [subtotal, discount, shippingFee]);

  const applyPromo = useCallback(
    (codeRaw) => {
      const code = String(codeRaw || '').trim().toUpperCase();
      if (!code) return { ok: false, error: 'Please enter a promo code.' };
      if (promoCode === code) return { ok: false, error: `Promo code ${code} is already applied.` };
      if (promoCode) return { ok: false, error: `Remove ${promoCode} before applying another code.` };
      if (!PROMO_CODES[code]) return { ok: false, error: 'Invalid promo code. Try ROVAAN10 or WELCOME500.' };
      setPromoCode(code);
      return { ok: true, message: `Promo code ${code} applied (${PROMO_CODES[code].label}).` };
    },
    [promoCode]
  );

  const removePromo = useCallback(() => setPromoCode(null), []);

  // Wishlist
  const toggleWishlist = useCallback((productId) => {
    let added = false;
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [...prev, productId];
    });
    return added;
  }, []);

  const isWishlisted = useCallback((productId) => wishlist.includes(productId), [wishlist]);

  // Orders (Real API)
  const placeOrder = useCallback(
    async (details) => {
      if (cartItems.length === 0) {
        return { ok: false, error: 'Your shopping bag is empty.' };
      }
      try {
        const order = await apiRequest('/orders', {
          method: 'POST',
          role: user ? 'customer' : null,
          body: {
            fullName: details.fullName.trim(),
            email: details.email.trim(),
            phone: details.phone.trim(),
            address: details.address.trim(),
            city: details.city.trim(),
            notes: details.notes?.trim() || '',
            promoCode: promoCode || undefined,
            items: cartItems.map((i) => ({ productId: i.product.id, qty: i.qty })),
          },
        });
        setCart([]);
        setPromoCode(null);
        await refreshProducts();
        if (user) await refreshMyOrders();
        if (adminUser) await refreshAdminData();
        return { ok: true, order };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [cartItems, promoCode, refreshProducts, refreshMyOrders, refreshAdminData, user, adminUser]
  );

  const trackOrder = useCallback(async (orderId) => {
    return apiRequest(`/orders/track/${encodeURIComponent(orderId.trim().toUpperCase())}`, {
      role: 'customer',
    });
  }, []);

  const guestLookupOrder = useCallback(async (orderId, contact) => {
    return apiRequest('/orders/guest-lookup', {
      method: 'POST',
      body: { orderId: orderId.trim().toUpperCase(), contact: contact.trim() },
    });
  }, []);

  // Real-time Socket.IO synchronization (auto-reconnects & cleans up listeners on unmount)
  useEffect(() => {
    const authToken = getToken('admin') || getToken('customer') || '';
    const socket = io(SOCKET_URL, {
      auth: authToken ? { token: authToken } : {},
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1500,
    });

    const upsertProduct = (list, item) => {
      const idx = list.findIndex((p) => p.id === item.id);
      if (idx === -1) return [item, ...list];
      const next = [...list];
      next[idx] = { ...next[idx], ...item };
      return next;
    };

    const onProductCreated = (product) => {
      if (product.isActive !== false) {
        setProducts((prev) => upsertProduct(prev, product));
      }
      setAdminProducts((prev) => (prev.length ? upsertProduct(prev, product) : prev));
    };

    const onProductUpdated = (product) => {
      setProducts((prev) => {
        if (product.isActive === false) return prev.filter((p) => p.id !== product.id);
        return upsertProduct(prev, product);
      });
      setAdminProducts((prev) => (prev.length ? upsertProduct(prev, product) : prev));
    };

    const onProductStock = (product) => {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, stock: product.stock } : p)));
      setAdminProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, stock: product.stock } : p)));
    };

    const onProductDeleted = ({ id }) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setAdminProducts((prev) => prev.filter((p) => p.id !== id));
    };

    const onOrderCreated = (order) => {
      setAdminOrders((prev) => {
        if (prev.some((o) => o.id === order.id)) return prev;
        return [order, ...prev];
      });
    };

    const onOrderUpdated = (order) => {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
      setAdminOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
    };

    const onOrderDeleted = ({ id }) => {
      setOrders((prev) => prev.filter((o) => o.id !== id));
      setAdminOrders((prev) => prev.filter((o) => o.id !== id));
    };

    const onCustomerCreated = (customer) => {
      if (!customer?.id) return;
      setCustomers((prev) => {
        if (prev.some((c) => c.id === customer.id)) return prev;
        return [customer, ...prev];
      });
    };

    let hasConnectedOnce = false;
    const onConnect = () => {
      if (hasConnectedOnce) {
        // Recover any missed events after a Socket.IO reconnect
        refreshProducts();
        if (user?.id) refreshMyOrders();
        if (adminUser?.id) refreshAdminData();
      }
      hasConnectedOnce = true;
    };

    socket.on('connect', onConnect);
    socket.on('product:created', onProductCreated);
    socket.on('product:updated', onProductUpdated);
    socket.on('product:stock', onProductStock);
    socket.on('inventory:updated', onProductStock);
    socket.on('product:deleted', onProductDeleted);
    socket.on('order:created', onOrderCreated);
    socket.on('order:updated', onOrderUpdated);
    socket.on('order:status-updated', onOrderUpdated);
    socket.on('order:deleted', onOrderDeleted);
    socket.on('customer:created', onCustomerCreated);

    return () => {
      socket.off('connect', onConnect);
      socket.off('product:created', onProductCreated);
      socket.off('product:updated', onProductUpdated);
      socket.off('product:stock', onProductStock);
      socket.off('inventory:updated', onProductStock);
      socket.off('product:deleted', onProductDeleted);
      socket.off('order:created', onOrderCreated);
      socket.off('order:updated', onOrderUpdated);
      socket.off('order:status-updated', onOrderUpdated);
      socket.off('order:deleted', onOrderDeleted);
      socket.off('customer:created', onCustomerCreated);
      socket.disconnect();
    };
  }, [user?.id, adminUser?.id]);

  // Customer Auth (STRICT — zero bypass!)
  const signupCustomer = useCallback(async ({ name, email, password, phone, address, city }) => {
    const res = await apiRequest('/auth/customer/signup', {
      method: 'POST',
      body: { name, email, password, phone, address, city },
    });
    setToken('customer', res.token);
    setUser(res.user);
    await refreshMyOrders();
    return res.user;
  }, [refreshMyOrders]);

  const loginCustomer = useCallback(async (email, password) => {
    const res = await apiRequest('/auth/customer/login', {
      method: 'POST',
      body: { email, password },
    });
    setToken('customer', res.token);
    setUser(res.user);
    await refreshMyOrders();
    return res.user;
  }, [refreshMyOrders]);

  const loginCustomerWithGoogle = useCallback(async (credential) => {
    const res = await apiRequest('/auth/customer/google', {
      method: 'POST',
      body: { credential },
    });
    setToken('customer', res.token);
    setUser(res.user);
    await refreshMyOrders();
    return res.user;
  }, [refreshMyOrders]);

  const updateProfile = useCallback(async (updates) => {
    const updated = await apiRequest('/users/profile', {
      method: 'PATCH',
      role: 'customer',
      body: updates,
    });
    setUser(updated);
    return updated;
  }, []);

  const logoutCustomer = useCallback(() => {
    setToken('customer', null);
    setUser(null);
    setOrders([]);
  }, []);

  // Admin Auth (STRICT — first-time setup + 2-step OTP verification)
  const getAdminStatus = useCallback(async () => {
    return apiRequest('/auth/admin/status');
  }, []);

  const setupAdminPassword = useCallback(async ({ email, password }) => {
    return apiRequest('/auth/admin/setup-password', {
      method: 'POST',
      body: { email, password },
    });
  }, []);

  const loginAdmin = useCallback(async (email, password) => {
    return apiRequest('/auth/admin/login', {
      method: 'POST',
      body: { email, password },
    });
  }, []);

  const verifyAdminOtp = useCallback(async (email, code) => {
    const res = await apiRequest('/auth/admin/verify-otp', {
      method: 'POST',
      body: { email, code },
    });
    setToken('admin', res.token);
    setAdminUser(res.user);
    await refreshAdminData();
    return res.user;
  }, [refreshAdminData]);

  const resendAdminOtp = useCallback(async (email) => {
    return apiRequest('/auth/admin/resend-otp', {
      method: 'POST',
      body: { email },
    });
  }, []);

  const logoutAdmin = useCallback(() => {
    setToken('admin', null);
    try {
      localStorage.removeItem('rovaan_admin_last_activity');
    } catch {
      // ignore storage errors
    }
    setAdminUser(null);
    setAdminOrders([]);
    setAdminProducts([]);
    setCustomers([]);
  }, []);

  // Admin CRUD
  const addProduct = useCallback(async (payload) => {
    const created = await apiRequest('/products', {
      method: 'POST',
      role: 'admin',
      body: payload,
    });
    await refreshAdminData();
    return created;
  }, [refreshAdminData]);

  const updateProduct = useCallback(async (productId, payload) => {
    const updated = await apiRequest(`/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      role: 'admin',
      body: payload,
    });
    await refreshAdminData();
    return updated;
  }, [refreshAdminData]);

  const deleteProduct = useCallback(async (productId) => {
    await apiRequest(`/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      role: 'admin',
    });
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    await refreshAdminData();
  }, [refreshAdminData]);

  const adjustStock = useCallback(async (productId, delta) => {
    const updated = await apiRequest(`/products/${encodeURIComponent(productId)}/stock`, {
      method: 'PATCH',
      role: 'admin',
      body: { delta },
    });
    await refreshAdminData();
    return updated;
  }, [refreshAdminData]);

  const updateOrderStatus = useCallback(async (orderId, status, note) => {
    const updated = await apiRequest(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      role: 'admin',
      body: { status, note },
    });
    await refreshAdminData();
    return updated;
  }, [refreshAdminData]);

  const updateOrderTracking = useCallback(async (orderId, { trackingNumber, courierName, note }) => {
    const updated = await apiRequest(`/orders/${encodeURIComponent(orderId)}/tracking`, {
      method: 'PATCH',
      role: 'admin',
      body: { trackingNumber, courierName, note },
    });
    await refreshAdminData();
    return updated;
  }, [refreshAdminData]);

  const deleteOrder = useCallback(async (orderId) => {
    const res = await apiRequest(`/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      role: 'admin',
    });
    setAdminOrders((prev) => prev.filter((o) => o.id !== orderId));
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    return res;
  }, []);

  // Reviews, Newsletter, Contact
  const fetchReviews = useCallback(async (productId) => {
    return apiRequest(`/reviews/${encodeURIComponent(productId)}`);
  }, []);

  const addReview = useCallback(async (productId, { author, rating, comment }) => {
    const created = await apiRequest('/reviews', {
      method: 'POST',
      body: { productId, author, rating, comment },
    });
    await refreshProducts();
    return created;
  }, [refreshProducts]);

  const subscribeNewsletter = useCallback(async (email) => {
    return apiRequest('/newsletter', { method: 'POST', body: { email } });
  }, []);

  const submitContactMessage = useCallback(async (msg) => {
    return apiRequest('/contact', { method: 'POST', body: msg });
  }, []);

  const value = {
    products,
    productsLoading,
    productsError,
    refreshProducts,
    cart,
    cartItems,
    cartCount,
    subtotal,
    discount,
    shippingFee,
    total,
    promoCode,
    wishlist,
    orders,
    ordersLoading,
    ordersError,
    adminOrders,
    adminProducts,
    customers,
    adminLoading,
    adminLoaded,
    adminError,
    user,
    adminUser,
    authReady,
    getCartQty,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromo,
    removePromo,
    toggleWishlist,
    isWishlisted,
    placeOrder,
    trackOrder,
    guestLookupOrder,
    signupCustomer,
    loginCustomer,
    loginCustomerWithGoogle,
    updateProfile,
    logoutCustomer,
    getAdminStatus,
    setupAdminPassword,
    loginAdmin,
    verifyAdminOtp,
    resendAdminOtp,
    logoutAdmin,
    refreshAdminData,
    refreshMyOrders,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    updateOrderStatus,
    updateOrderTracking,
    deleteOrder,
    fetchReviews,
    addReview,
    subscribeNewsletter,
    submitContactMessage,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
