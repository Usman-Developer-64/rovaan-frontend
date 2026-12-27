import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file.'));
    }
    if (file.size > 2 * 1024 * 1024) {
      return reject(new Error('Each image must be smaller than 2 MB.'));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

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
    image: existing?.image || '',
    gallery: Array.isArray(existing?.gallery)
      ? existing.gallery.filter((u) => u && u !== existing?.image)
      : [],
    shortDesc: existing?.shortDesc || '',
    description: existing?.description || '',
    topNotes: existing?.notes?.top?.join(', ') || '',
    heartNotes: existing?.notes?.heart?.join(', ') || '',
    baseNotes: existing?.notes?.base?.join(', ') || '',
    isActive: existing?.isActive !== false,
  });
  const [errors, setErrors] = useState({});
  const [thumbUrlInput, setThumbUrlInput] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [replaceGalleryIdx, setReplaceGalleryIdx] = useState(null);
  const thumbFileRef = useRef(null);
  const galleryFileRef = useRef(null);
  const replaceGalleryFileRef = useRef(null);

  const handleThumbUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
      setErrors((prev) => ({ ...prev, image: undefined }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddThumbUrl = () => {
    const url = thumbUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({ ...prev, image: url }));
    setErrors((prev) => ({ ...prev, image: undefined }));
    setThumbUrlInput('');
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    const added = [];
    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        added.push(dataUrl);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    if (added.length > 0) {
      setForm((prev) => ({
        ...prev,
        gallery: [...prev.gallery, ...added],
      }));
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.includes(url) ? prev.gallery : [...prev.gallery, url],
    }));
    setGalleryUrlInput('');
  };

  const handleReplaceGalleryFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || replaceGalleryIdx === null) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((prev) => ({
        ...prev,
        gallery: prev.gallery.map((item, idx) => (idx === replaceGalleryIdx ? dataUrl : item)),
      }));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setReplaceGalleryIdx(null);
    }
  };

  const handleMakeThumbnail = (idx) => {
    setForm((prev) => {
      const picked = prev.gallery[idx];
      if (!picked) return prev;
      const rest = prev.gallery.filter((_, i) => i !== idx);
      if (prev.image) rest.unshift(prev.image);
      return { ...prev, image: picked, gallery: rest };
    });
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleRemoveGallery = (idx) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== idx),
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.sku.trim()) next.sku = 'SKU is required.';
    if (!form.price || Number(form.price) <= 0) next.price = 'Price must be greater than 0.';
    if (form.stock === '' || Number(form.stock) < 0) next.stock = 'Stock cannot be negative.';
    if (!form.shortDesc.trim()) next.shortDesc = 'Short description is required.';
    if (!form.image.trim()) next.image = 'Thumbnail image is required.';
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
      gallery: Array.from(new Set([form.image, ...form.gallery.filter(Boolean)])),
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

        {/* Thumbnail & Gallery Image Manager */}
        <aside className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 sm:p-5 flex flex-col gap-3.5">
          {/* Hidden file inputs */}
          <input ref={thumbFileRef} type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
          <input ref={galleryFileRef} type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="hidden" />
          <input ref={replaceGalleryFileRef} type="file" accept="image/*" onChange={handleReplaceGalleryFile} className="hidden" />

          {/* Main Thumbnail */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">
                Thumbnail Image <span className="text-light-error">*</span>
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">Main Cover</span>
            </div>

            {form.image ? (
              <div className="relative h-52 w-full rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low group">
                <img src={form.image} alt="Product thumbnail preview" className="w-full h-full object-contain bg-light-surface-container-low" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => thumbFileRef.current?.click()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/95 text-light-on-surface border border-light-outline-variant font-label text-label-sm shadow-sm hover:bg-light-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">edit</span>
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm shadow-sm hover:opacity-90"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">delete</span>
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => thumbFileRef.current?.click()}
                className={`h-44 w-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 p-4 text-center transition-colors ${
                  errors.image
                    ? 'border-light-error bg-light-error-container/20'
                    : 'border-light-outline-variant bg-light-surface-container-low hover:border-light-primary'
                }`}
              >
                <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                  add_photo_alternate
                </span>
                <span className="font-label text-label-md text-light-on-surface">Upload Thumbnail</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">PNG, JPG or WEBP (max 2 MB)</span>
              </button>
            )}

            <div className="flex gap-2">
              <input
                type="url"
                value={thumbUrlInput}
                onChange={(e) => setThumbUrlInput(e.target.value)}
                placeholder="Or paste thumbnail image URL"
                className="flex-1 min-w-0 rounded-lg border-light-outline-variant bg-light-surface text-body-sm focus:border-light-primary focus:ring-0"
              />
              <button
                type="button"
                onClick={handleAddThumbUrl}
                className="px-3.5 py-2 rounded-lg border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Set
              </button>
            </div>
            {errors.image && <p className="text-body-sm text-light-error">{errors.image}</p>}
          </div>

          <hr className="border-light-outline-variant" />

          {/* Additional Gallery Images */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-sm text-light-on-surface">
                Gallery Images ({form.gallery.length})
              </h3>
              <button
                type="button"
                onClick={() => galleryFileRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
                Add Images
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={galleryUrlInput}
                onChange={(e) => setGalleryUrlInput(e.target.value)}
                placeholder="Paste additional image URL"
                className="flex-1 min-w-0 rounded-lg border-light-outline-variant bg-light-surface text-body-sm focus:border-light-primary focus:ring-0"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="px-3.5 py-2 rounded-lg border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Add
              </button>
            </div>

            {form.gallery.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant text-center py-4 rounded-xl bg-light-surface-container-low border border-dashed border-light-outline-variant">
                No additional images added yet.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {form.gallery.map((imgUrl, idx) => (
                  <div key={`${idx}-${imgUrl.slice(0, 24)}`} className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low flex flex-col">
                    <div className="h-20 overflow-hidden">
                      <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-1 flex items-center justify-between bg-white border-t border-light-outline-variant">
                      <button
                        type="button"
                        onClick={() => handleMakeThumbnail(idx)}
                        title="Set as thumbnail"
                        className="p-1 rounded-md text-light-primary hover:bg-light-surface-container-low"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">star</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceGalleryIdx(idx);
                          replaceGalleryFileRef.current?.click();
                        }}
                        title="Edit / Replace image"
                        className="p-1 rounded-md text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveGallery(idx)}
                        title="Delete image"
                        className="p-1 rounded-md text-light-error hover:bg-light-error-container/40"
                      >
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </form>
    </AdminLayout>
  );
}
