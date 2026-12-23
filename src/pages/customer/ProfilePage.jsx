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
    if (!form.name.trim()) {
      showToast('Name is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile(form);
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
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
          <form onSubmit={handleSave} className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Profile & Default Address</h2>
            <div>
              <label className="block font-label text-label-sm mb-1">Full Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0" />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0" />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Street Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0" />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">City</label>
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0" />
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
