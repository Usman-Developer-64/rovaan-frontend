import { useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { ImageWithLoader } from '../../components/LoadingUI.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, SHIPPING_THRESHOLD } from '../../utils/format.js';

export default function CartPage() {
  const {
    cartItems,
    subtotal,
    discount,
    shippingFee,
    total,
    promoCode,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromo,
    removePromo,
  } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const remainingForFreeShip = Math.max(0, SHIPPING_THRESHOLD - subtotal);

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    setPromoError('');
    const res = applyPromo(promoInput);
    if (res.ok) {
      showToast(res.message, 'success');
      setPromoInput('');
    } else {
      setPromoError(res.error);
    }
  };

  const handleQty = (productId, nextQty) => {
    const res = updateCartQty(productId, nextQty);
    if (!res.ok) showToast(res.error, 'warning');
  };

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="mb-8">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
            Your Selection
          </span>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
            Shopping Bag
          </h1>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl py-16 px-6 text-center flex flex-col items-center gap-4">
            <span className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                shopping_bag
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Your Bag is Empty
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Explore our botanical fragrances and find your signature scent.
              </p>
            </div>
            <Link
              to="/shop"
              className="px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Browse Perfumes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {remainingForFreeShip > 0 ? (
                <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl px-5 py-3 flex items-center gap-3">
                  <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
                    local_shipping
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface">
                    Add <strong className="tabular-nums">{formatPKR(remainingForFreeShip)}</strong> more to unlock complimentary nationwide shipping.
                  </p>
                </div>
              ) : (
                <div className="bg-success-container text-on-success-container rounded-xl px-5 py-3 flex items-center gap-3">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    check_circle
                  </span>
                  <p className="font-body text-body-sm font-medium">
                    Your order qualifies for complimentary nationwide shipping.
                  </p>
                </div>
              )}

              {cartItems.map(({ product, qty, lineTotal }) => (
                <article
                  key={product.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 sm:p-5 flex gap-4 sm:gap-5 items-center"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="w-20 h-24 sm:w-24 sm:h-28 rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low shrink-0"
                  >
                    <ImageWithLoader
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${product.id}`}
                          className="font-headline text-headline-sm text-light-on-surface hover:text-light-primary leading-snug"
                        >
                          {product.name}
                        </Link>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {product.concentration} · {product.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          confirm({
                            title: 'Remove Item?',
                            message: `Are you sure you want to remove "${product.name}" from your shopping bag?`,
                            confirmLabel: 'Remove',
                            variant: 'destructive',
                            onConfirm: () => {
                              removeFromCart(product.id);
                              showToast(`Removed ${product.name} from bag.`, 'info');
                            },
                          })
                        }
                        aria-label={`Remove ${product.name}`}
                        className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete_outline
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="inline-flex items-center border border-light-outline-variant rounded-full">
                        <button
                          type="button"
                          onClick={() => handleQty(product.id, qty - 1)}
                          disabled={qty <= 1}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-light-surface-container-low disabled:opacity-40"
                        >
                          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">remove</span>
                        </button>
                        <span className="w-8 text-center font-label text-label-md tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => handleQty(product.id, qty + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-light-surface-container-low"
                        >
                          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">add</span>
                        </button>
                      </div>

                      <p className="font-title text-title-md text-light-on-surface tabular-nums">
                        {formatPKR(lineTotal)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-5 sticky top-28">
              <h2 className="font-headline text-headline-sm text-light-on-surface">Order Summary</h2>

              {/* Promo Code */}
              <div className="flex flex-col gap-2">
                {promoCode ? (
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-success-container text-on-success-container">
                    <span className="font-mono text-mono-sm font-medium">{promoCode} applied</span>
                    <button
                      type="button"
                      onClick={() => {
                        removePromo();
                        showToast('Promo code removed.', 'info');
                      }}
                      className="font-label text-label-sm underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePromoSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (e.g. ROVAAN10)"
                      aria-label="Promo code"
                      className="flex-1 min-w-0 rounded-full border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-sm focus:border-light-primary focus:ring-0"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low shrink-0"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoError && (
                  <p className="font-body text-body-sm text-light-error">{promoError}</p>
                )}
              </div>

              <dl className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant font-body text-body-md">
                <div className="flex justify-between">
                  <dt className="text-light-on-surface-variant">Subtotal</dt>
                  <dd className="tabular-nums text-light-on-surface">{formatPKR(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>Discount ({promoCode})</dt>
                    <dd className="tabular-nums">-{formatPKR(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-light-on-surface-variant">Shipping</dt>
                  <dd className="tabular-nums text-light-on-surface">
                    {shippingFee === 0 ? 'Complimentary' : formatPKR(shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-light-outline-variant font-title text-title-lg">
                  <dt>Total (COD)</dt>
                  <dd className="tabular-nums text-light-primary">{formatPKR(total)}</dd>
                </div>
              </dl>

              <Link
                to="/checkout"
                className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary text-center font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/shop"
                className="w-full py-2.5 rounded-full border border-light-outline-variant text-center font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                Continue Shopping
              </Link>
              <button
                type="button"
                onClick={() =>
                  confirm({
                    title: 'Clear Entire Bag?',
                    message: 'Are you sure you want to remove all products from your cart?',
                    confirmLabel: 'Clear Bag',
                    variant: 'destructive',
                    icon: 'remove_shopping_cart',
                    onConfirm: () => {
                      clearCart();
                      showToast('Your shopping bag has been cleared.', 'info');
                    },
                  })
                }
                className="w-full py-2 font-label text-label-sm text-light-error hover:underline"
              >
                Clear Shopping Bag
              </button>
            </aside>
          </div>
        )}
      </section>
    </CustomerLayout>
  );
}
