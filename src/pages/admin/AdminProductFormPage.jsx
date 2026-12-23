import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ATELIER_IMAGES } from '../../utils/format.js';

export default function AdminProductFormPage({ mode = 'add' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { adminProducts: products, addProduct, updateProduct } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const existing = mode === 'edit' ? products.find((p) => p.id === id) : null;

  const [form, setForm] = useState({
    name: existing?.name || '',
    sku: existing?.sku || `RVN-${Math.floor(Math.random() * 90 + 10)}`,
    family: existing?.family || 'Woody',
    concentration: existing?.concentration || 'Eau de Parfum',
    oilPercent: existing?.oilPercent || '22%',
    size: existing?.size || '100ml',
    price: existing?.price ?? 4800,
    stock: existing?.stock ?? 15,
    badge: existing?.badge || 'New Arrival',
    image: existing?.image || ATELIER_IMAGES[0].url,
    shortDesc: existing?.shortDesc || '',
    description: existing?.description || '',
    topNotes: existing?.notes?.top?.join(', ') || '',
    heartNotes: existing?.notes?.heart?.join(', ') || '',
    baseNotes: existing?.notes?.base?.join(', ') || '',
    isActive: existing?.isActive !== false,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.sku.trim()) next.sku = 'SKU is required.';
    if (!form.price || Number(form.price) <= 0) next.price = 'Price must be greater than 0.';
    if (form.stock === '' || Number(form.stock) < 0) next.stock = 'Stock cannot be negative.';
    if (!form.shortDesc.trim()) next.shortDesc = 'Short description is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      family: form.family,
      concentration: form.concentration,
      oilPercent: form.oilPercent,
      size: form.size,
      price: Number(form.price),
      stock: Number(form.stock),
      badge: form.badge,
      image: form.image,
      shortDesc: form.shortDesc.trim(),
      description: form.description.trim() || form.shortDesc.trim(),
      notes: {
        top: form.topNotes.split(',').map((s) => s.trim()).filter(Boolean),
        heart: form.heartNotes.split(',').map((s) => s.trim()).filter(Boolean),
        base: form.baseNotes.split(',').map((s) => s.trim()).filter(Boolean),
      },
      isActive: form.isActive,
    };

    const isEdit = mode === 'edit' && Boolean(existing);
    confirm({
      title: isEdit ? 'Save Product Changes?' : 'Add New Product?',
      message: isEdit
        ? `Are you sure you want to update "${payload.name}"?`
        : `Are you sure you want to add "${payload.name}" to the ROVAAN catalog?`,
      confirmLabel: isEdit ? 'Save Changes' : 'Add Product',
      variant: 'success',
      icon: isEdit ? 'edit' : 'add_circle',
      onConfirm: async () => {
        try {
          if (isEdit) {
            await updateProduct(existing.id, payload);
            showToast(`Updated "${payload.name}".`, 'success');
          } else {
            await addProduct(payload);
            showToast(`Added "${payload.name}" to catalog.`, 'success');
          }
          navigate('/admin/products');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  return (
    <AdminLayout
      title={mode === 'edit' ? `Edit: ${existing?.name || 'Product'}` : 'Add New Product'}
      subtitle="Configure fragrance pricing, stock, notes, and storefront imagery."
      action={
        <Link
          to="/admin/products"
          className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
        >
          Back to Products
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-label-sm mb-1">Perfume Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Sandalwood & Cardamom"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
              {errors.name && <p className="text-body-sm text-light-error mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">SKU *</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface font-mono focus:border-light-primary focus:ring-0"
              />
              {errors.sku && <p className="text-body-sm text-light-error mt-1">{errors.sku}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-label text-label-sm mb-1">Olfactory Family</label>
              <select
                value={form.family}
                onChange={(e) => setForm({ ...form, family: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              >
                {['Woody', 'Oriental', 'Floral', 'Citrus', 'Gourmand'].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Concentration</label>
              <select
                value={form.concentration}
                onChange={(e) => setForm({ ...form, concentration: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              >
                <option value="Eau de Parfum">Eau de Parfum</option>
                <option value="Extrait de Parfum">Extrait de Parfum</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Bottle Size</label>
              <select
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              >
                <option value="30ml">30ml</option>
                <option value="50ml">50ml</option>
                <option value="100ml">100ml</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-label text-label-sm mb-1">Price (PKR) *</label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface tabular-nums focus:border-light-primary focus:ring-0"
              />
              {errors.price && <p className="text-body-sm text-light-error mt-1">{errors.price}</p>}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Stock Qty *</label>
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface tabular-nums focus:border-light-primary focus:ring-0"
              />
              {errors.stock && <p className="text-body-sm text-light-error mt-1">{errors.stock}</p>}
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Badge Label</label>
              <select
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              >
                <option value="New Arrival">New Arrival</option>
                <option value="Bestseller">Bestseller</option>
                <option value="Top Rated">Top Rated</option>
                <option value="Fresh Favorite">Fresh Favorite</option>
                <option value="">None</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-label text-label-sm mb-1">Short Description (Card) *</label>
            <input
              type="text"
              value={form.shortDesc}
              onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
              placeholder="e.g. Mysore sandalwood, green cardamom, and warm iris."
              className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
            />
            {errors.shortDesc && <p className="text-body-sm text-light-error mt-1">{errors.shortDesc}</p>}
          </div>

          <div>
            <label className="block font-label text-label-sm mb-1">Full Editorial Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-label text-label-sm mb-1">Top Notes (comma-separated)</label>
              <input
                type="text"
                value={form.topNotes}
                onChange={(e) => setForm({ ...form, topNotes: e.target.value })}
                placeholder="Bergamot, Cardamom"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Heart Notes</label>
              <input
                type="text"
                value={form.heartNotes}
                onChange={(e) => setForm({ ...form, heartNotes: e.target.value })}
                placeholder="Rose, Iris, Cedar"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Base Notes</label>
              <input
                type="text"
                value={form.baseNotes}
                onChange={(e) => setForm({ ...form, baseNotes: e.target.value })}
                placeholder="Vetiver, Amber, Oud"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span className="font-label text-label-md text-light-on-surface">Published on Storefront</span>
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              {mode === 'edit' ? 'Save Changes' : 'Save Product'}
            </button>
            <Link
              to="/admin/products"
              className="px-6 py-3 rounded-full border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
            >
              Cancel
            </Link>
          </div>
        </div>

        {/* Image Selector */}
        <aside className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-light-on-surface">Product Image</h2>
          <div className="aspect-[3/4] rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <img src={form.image} alt="Selected preview" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {ATELIER_IMAGES.map((img) => (
              <button
                key={img.url}
                type="button"
                onClick={() => setForm({ ...form, image: img.url })}
                title={img.label}
                className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                  form.image === img.url ? 'border-light-primary' : 'border-light-outline-variant'
                }`}
              >
                <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </aside>
      </form>
    </AdminLayout>
  );
}
