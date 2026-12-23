import { useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, isValidEmail, isValidPhone } from '../../utils/format.js';

export default function CheckoutPage() {
  const {
    cartItems,
    subtotal,
    discount,
    shippingFee,
    total,
    promoCode,
    applyPromo,
    removePromo,
    placeOrder,
    user,
  } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Lahore',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!isValidEmail(form.email)) next.email = 'Please enter a valid email address.';
    if (!isValidPhone(form.phone)) next.phone = 'Enter a valid phone number (10–14 digits).';
    if (form.address.trim().length < 8) next.address = 'Please provide a complete street delivery address.';
    if (!form.city.trim()) next.city = 'City is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields before placing your order.', 'error');
      return;
    }
    confirm({
      title: 'Place Cash on Delivery Order?',
      message: `Are you sure you want to place this Cash on Delivery order for ${formatPKR(total)}?`,
      confirmLabel: 'Place Order',
      variant: 'success',
      icon: 'shopping_bag',
      onConfirm: async () => {
        setSubmitting(true);
        try {
          const res = await placeOrder(form);
          if (!res.ok) {
            showToast(res.error, 'error');
            throw new Error(res.error);
          }
          setPlacedOrder(res.order);
          showToast(`Order ${res.order.id} placed successfully!`, 'success');
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const handlePromo = (e) => {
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

  if (placedOrder) {
    return (
      <CustomerLayout>
        <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-6">
          <span className="w-20 h-20 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-display-md" aria-hidden="true">check_circle</span>
          </span>
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-success">Order Confirmed</span>
            <h1 className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface mt-1">
              Thank You, {placedOrder.customerName.split(' ')[0]}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant mt-2">
              Your Cash on Delivery order has been saved and our concierge will confirm it shortly.
            </p>
          </div>

          <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-left flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <span className="font-body text-body-sm text-light-on-surface-variant">Order ID</span>
              <span className="font-mono text-mono-md font-bold text-light-primary">{placedOrder.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant">Payment Method</span>
              <span className="font-label text-label-md text-light-on-surface">Cash on Delivery</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant">Payable on Delivery</span>
              <span className="font-title text-title-md tabular-nums text-light-primary">{formatPKR(placedOrder.total)}</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">Delivery To</span>
              <span className="font-body text-body-sm text-right text-light-on-surface">
                {placedOrder.address}, {placedOrder.city}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/tracking?order=${placedOrder.id}`}
              className="btn-press px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              Track Order Status
            </Link>
            <Link
              to="/shop"
              className="btn-press px-7 py-3 rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="mb-8">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">Cash on Delivery</span>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">Checkout</h1>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-12 text-center flex flex-col items-center gap-4">
            <p className="font-headline text-headline-md text-light-on-surface">Your bag is empty</p>
            <Link to="/shop" className="btn-press px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md">
              Explore Fragrances
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
              <h2 className="font-headline text-headline-sm text-light-on-surface border-b border-light-outline-variant pb-3">
                Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className={`w-full rounded-lg bg-light-surface font-body text-body-md focus:ring-0 ${
                      errors.fullName ? 'border-light-error' : 'border-light-outline-variant focus:border-light-primary'
                    }`}
                  />
                  {errors.fullName && <p className="text-body-sm text-light-error mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block font-label text-label-sm text-light-on-surface mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+92 300 0000000"
                    className={`w-full rounded-lg bg-light-surface font-body text-body-md focus:ring-0 ${
                      errors.phone ? 'border-light-error' : 'border-light-outline-variant focus:border-light-primary'
                    }`}
                  />
                  {errors.phone && <p className="text-body-sm text-light-error mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className={`w-full rounded-lg bg-light-surface font-body text-body-md focus:ring-0 ${
                      errors.email ? 'border-light-error' : 'border-light-outline-variant focus:border-light-primary'
                    }`}
                  />
                  {errors.email && <p className="text-body-sm text-light-error mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block font-label text-label-sm text-light-on-surface mb-1">City *</label>
                  <select
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-lg border-light-outline-variant bg-light-surface font-body text-body-md focus:border-light-primary focus:ring-0"
                  >
                    {['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">Complete Street Address *</label>
                <textarea
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House/Apartment number, Street, Sector/Block, Landmark"
                  className={`w-full rounded-lg bg-light-surface font-body text-body-md focus:ring-0 ${
                    errors.address ? 'border-light-error' : 'border-light-outline-variant focus:border-light-primary'
                  }`}
                />
                {errors.address && <p className="text-body-sm text-light-error mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">Delivery Notes (Optional)</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Call before delivery"
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>

              <div className="p-4 rounded-xl bg-light-surface-container-low border border-light-primary flex items-start gap-3">
                <span className="material-symbols-outlined text-light-primary text-title-lg mt-0.5" aria-hidden="true">payments</span>
                <div>
                  <p className="font-title text-title-sm text-light-on-surface">Cash on Delivery (COD)</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Pay <strong className="tabular-nums text-light-on-surface">{formatPKR(total)}</strong> in cash to the courier upon delivery.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-press w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
              >
                {submitting ? 'Placing Order…' : `Place COD Order · ${formatPKR(total)}`}
              </button>
            </form>

            <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-5 sticky top-24">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Order Items ({cartItems.reduce((s, i) => s + i.qty, 0)})
              </h2>
              <ul className="divide-y divide-light-outline-variant">
                {cartItems.map(({ product, qty, lineTotal }) => (
                  <li key={product.id} className="py-3 flex items-center gap-3">
                    <img src={product.image} alt={product.name} className="w-14 h-16 object-cover rounded-lg border border-light-outline-variant shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-title-sm text-light-on-surface truncate">{product.name}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{product.size} × {qty}</p>
                    </div>
                    <span className="font-title text-title-sm tabular-nums text-light-on-surface">{formatPKR(lineTotal)}</span>
                  </li>
                ))}
              </ul>

              {promoCode ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-success-container text-on-success-container">
                  <span className="font-mono text-mono-sm">{promoCode} applied</span>
                  <button type="button" onClick={removePromo} className="font-label text-label-sm underline">Remove</button>
                </div>
              ) : (
                <form onSubmit={handlePromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (ROVAAN10)"
                    className="flex-1 min-w-0 rounded-full border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-sm focus:border-light-primary focus:ring-0"
                  />
                  <button type="submit" className="btn-press px-4 py-2 rounded-full border border-light-primary text-light-primary font-label text-label-sm">
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="text-body-sm text-light-error -mt-3">{promoError}</p>}

              <dl className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant font-body text-body-md">
                <div className="flex justify-between">
                  <dt className="text-light-on-surface-variant">Subtotal</dt>
                  <dd className="tabular-nums">{formatPKR(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>Discount ({promoCode})</dt>
                    <dd className="tabular-nums">-{formatPKR(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-light-on-surface-variant">Shipping</dt>
                  <dd className="tabular-nums">{shippingFee === 0 ? 'Complimentary' : formatPKR(shippingFee)}</dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-light-outline-variant font-title text-title-lg">
                  <dt>Total Payable</dt>
                  <dd className="tabular-nums text-light-primary">{formatPKR(total)}</dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </section>
    </CustomerLayout>
  );
}
