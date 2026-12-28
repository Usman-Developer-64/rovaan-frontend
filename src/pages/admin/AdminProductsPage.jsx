import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { TableSkeleton } from '../../components/LoadingUI.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { OLFACTORY_FAMILIES } from '../../data/seed.js';
import { formatPKR, STOCK_STATUS } from '../../utils/format.js';

export default function AdminProductsPage() {
  const { adminProducts: products, deleteProduct, updateProduct, adminLoading, adminLoaded, adminError, refreshAdminData } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [search, setSearch] = useState('');
  const [family, setFamily] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (family !== 'All' && p.family !== family) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q)
      );
    });
  }, [products, search, family]);

  const requestDelete = (product) => {
    confirm({
      title: 'Delete Product?',
      message: `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      confirmLabel: 'Delete Product',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          await deleteProduct(product.id);
          showToast(`Deleted "${product.name}".`, 'info');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  return (
    <AdminLayout
      title="Products Management"
      subtitle={`${products.length} fragrances in your catalog.`}
      action={
        <Link
          to="/admin/add-product"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          Add New Product
        </Link>
      }
    >
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, or family…"
            className="w-full pl-11 pr-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary focus:ring-0"
          />
        </div>
        <select
          value={family}
          onChange={(e) => setFamily(e.target.value)}
          className="px-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary focus:ring-0"
        >
          {OLFACTORY_FAMILIES.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {adminLoading && !adminLoaded ? (
        <TableSkeleton rows={6} columns={6} />
      ) : adminError && !adminLoaded ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-headline-lg text-light-error" aria-hidden="true">cloud_off</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">{adminError}</p>
          <button type="button" onClick={refreshAdminData} className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            Try Again
          </button>
        </div>
      ) : (
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Product</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">SKU</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Family</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Price</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Stock</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Visibility</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center font-body text-body-md text-light-on-surface-variant">
                    No products match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const stockBadge = STOCK_STATUS(p.stock);
                  return (
                    <tr key={p.id} className="hover:bg-light-surface-container-low/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="w-11 h-12 rounded-lg object-cover border border-light-outline-variant shrink-0" />
                          <div>
                            <p className="font-title text-title-sm text-light-on-surface">{p.name}</p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">{p.concentration} · {p.size}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">{p.sku}</td>
                      <td className="px-4 py-3 font-body text-body-sm">{p.family}</td>
                      <td className="px-4 py-3 font-title text-title-sm tabular-nums whitespace-nowrap">{formatPKR(p.price)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${stockBadge.tone}`}>
                          {stockBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await updateProduct(p.id, { isActive: p.isActive === false ? true : false });
                              showToast(
                                p.isActive === false ? `${p.name} published.` : `${p.name} hidden from storefront.`,
                                'info'
                              );
                            } catch (err) {
                              showToast(err.message, 'error');
                            }
                          }}
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm border transition-colors ${
                            p.isActive !== false
                              ? 'border-success text-success bg-success-container/40'
                              : 'border-light-outline-variant text-light-on-surface-variant'
                          }`}
                        >
                          {p.isActive !== false ? 'Active' : 'Hidden'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/edit-product/${p.id}`}
                            className="px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => requestDelete(p)}
                            className="px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-error hover:bg-light-error-container/50 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </AdminLayout>
  );
}
