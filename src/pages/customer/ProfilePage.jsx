import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR, ORDER_STATUS_STYLES } from '../../utils/format.js';

export default function ProfilePage() {
  const { user, updateProfile, logoutCustomer, orders, wishlist } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Lahore',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <CustomerLayout>
        <section className="max-w-lg mx-auto px-4 py-20 text-center flex flex-col items-center gap-5">
          <span className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">person</span>
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Sign In to View Your Account</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Please sign in or create an account to manage your profile and view your order history.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/login" className="btn-press px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md">
              Sign In
            </Link>
            <Link to="/signup" className="btn-press px-7 py-3 rounded-full border border-light-outline-variant font-label text-label-md">
              Create Account
            </Link>
          </div>
        </section>
      </CustomerLayout>
    );
  }

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    if (!form.phone.trim()) {
      errs.phone = 'Phone number is required.';
    } else if (form.phone.replace(/\D/g, '').length < 10) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (!form.address.trim()) errs.address = 'Street address is required.';
    if (!form.city.trim()) errs.city = 'City is required.';

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
      });
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleLogout = () => {
    logoutCustomer();
    showToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-light-outline-variant">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">Customer Account</span>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
              Welcome, {user.name}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-press px-5 py-2.5 rounded-full border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
          >
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Total Orders</p>
            <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">{orders.length}</p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Wishlist Saved</p>
            <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">{wishlist.length}</p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Preferred Payment</p>
            <p className="font-headline text-headline-sm text-light-on-surface mt-2">Cash on Delivery</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={handleSave} noValidate className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Profile & Default Address</h2>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Full Name <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Enter your full name"
                className={`w-full rounded-lg bg-light-surface focus:ring-0 ${
                  fieldErrors.name
                    ? 'border-light-error focus:border-light-error'
                    : 'border-light-outline-variant focus:border-light-primary'
                }`}
              />
              {fieldErrors.name && (
                <p className="mt-1 font-body text-body-sm text-light-error">{fieldErrors.name}</p>
              )}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Phone <span className="text-light-error">*</span>
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="03XX-XXXXXXX"
                className={`w-full rounded-lg bg-light-surface focus:ring-0 ${
                  fieldErrors.phone
                    ? 'border-light-error focus:border-light-error'
                    : 'border-light-outline-variant focus:border-light-primary'
                }`}
              />
              {fieldErrors.phone && (
                <p className="mt-1 font-body text-body-sm text-light-error">{fieldErrors.phone}</p>
              )}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                Street Address <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="House #, Street, Area"
                className={`w-full rounded-lg bg-light-surface focus:ring-0 ${
                  fieldErrors.address
                    ? 'border-light-error focus:border-light-error'
                    : 'border-light-outline-variant focus:border-light-primary'
                }`}
              />
              {fieldErrors.address && (
                <p className="mt-1 font-body text-body-sm text-light-error">{fieldErrors.address}</p>
              )}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">
                City <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="Enter your city"
                className={`w-full rounded-lg bg-light-surface focus:ring-0 ${
                  fieldErrors.city
                    ? 'border-light-error focus:border-light-error'
                    : 'border-light-outline-variant focus:border-light-primary'
                }`}
              />
              {fieldErrors.city && (
                <p className="mt-1 font-body text-body-sm text-light-error">{fieldErrors.city}</p>
              )}
            </div>
            <button type="submit" disabled={saving} className="btn-press px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 w-fit mt-1">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>

          <div className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">Recent Orders</h2>
              <Link to="/orders" className="font-label text-label-sm text-light-primary hover:underline">View All</Link>
            </div>
            {orders.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant py-6 text-center">You have not placed any orders yet.</p>
            ) : (
              <div className="divide-y divide-light-outline-variant">
                {orders.slice(0, 4).map((o) => (
                  <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <Link to={`/tracking?order=${o.id}`} className="font-mono text-mono-md font-bold text-light-primary hover:underline">{o.id}</Link>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{o.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${ORDER_STATUS_STYLES[o.status] || ''}`}>{o.status}</span>
                      <span className="font-title text-title-sm tabular-nums">{formatPKR(o.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
