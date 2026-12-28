import { useMemo, useState } from 'react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { TableSkeleton } from '../../components/LoadingUI.jsx';
import { useConfirm } from '../../context/ConfirmContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { STOCK_STATUS } from '../../utils/format.js';

export default function AdminInventoryPage() {
  const { adminProducts: products, adjustStock, updateProduct, adminLoading, adminLoaded, adminError, refreshAdminData } = useStore();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [customStock, setCustomStock] = useState({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === 'Out' && p.stock > 0) return false;
      if (filter === 'Low' && (p.stock <= 0 || p.stock > 6)) return false;
      if (filter === 'In' && p.stock <= 6) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [products, search, filter]);

  const handleAdjust = (product, delta) => {
    const label = delta > 0 ? `+${delta}` : `${delta}`;
    confirm({
      title: 'Update Product Stock?',
      message: `Adjust stock for "${product.name}" by ${label} bottle(s)? (New stock: ${Math.max(0, product.stock + delta)})`,
      confirmLabel: 'Update Stock',
      variant: delta < 0 ? 'warning' : 'success',
      icon: 'inventory',
      onConfirm: async () => {
        try {
          await adjustStock(product.id, delta);
          showToast(`${product.name} stock updated (${label}).`, 'success');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  const handleSetExactStock = (product) => {
    const raw = customStock[product.id];
    const parsed = Math.floor(Number(raw));
    if (raw === '' || raw === undefined || !Number.isFinite(parsed) || parsed < 0) {
      showToast('Please enter a valid stock quantity (0 or more).', 'error');
      return;
    }
    confirm({
      title: 'Set Exact Stock?',
      message: `Set stock for "${product.name}" to ${parsed} bottle(s)?`,
      confirmLabel: 'Save Stock',
      variant: 'success',
      icon: 'inventory',
      onConfirm: async () => {
        try {
          await updateProduct(product.id, { stock: parsed });
          setCustomStock((prev) => ({ ...prev, [product.id]: '' }));
          showToast(`${product.name} stock set to ${parsed}.`, 'success');
        } catch (err) {
          showToast(err.message, 'error');
          throw err;
        }
      },
    });
  };

  const outCount = products.filter((p) => p.stock <= 0).length;
  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= 6).length;
  const totalBottles = products.reduce((s, p) => s + p.stock, 0);

  return (
    <AdminLayout
      title="Inventory Management"
      subtitle="Monitor bottle counts and restock low-inventory SKUs directly."
    >
      {adminLoading && !adminLoaded ? (
        <TableSkeleton rows={6} columns={5} />
      ) : adminError && !adminLoaded ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-headline-lg text-light-error" aria-hidden="true">cloud_off</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">{adminError}</p>
          <button type="button" onClick={refreshAdminData} className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            Try Again
          </button>
        </div>
      ) : (
      <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
          <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Total Bottles on Hand</p>
          <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">{totalBottles}</p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
          <p className="font-label text-label-sm text-warning uppercase">Low Stock SKUs (1–6)</p>
          <p className="font-headline text-headline-lg text-warning tabular-nums mt-1">{lowCount}</p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
          <p className="font-label text-label-sm text-light-error uppercase">Out of Stock SKUs</p>
          <p className="font-headline text-headline-lg text-light-error tabular-nums mt-1">{outCount}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined text-light-outline absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU or fragrance name…"
            className="w-full pl-11 pr-4 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:ring-0"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'All', label: 'All' },
            { id: 'Out', label: 'Out of Stock' },
            { id: 'Low', label: 'Low Stock' },
            { id: 'In', label: 'In Stock' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full font-label text-label-sm ${
                filter === tab.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Fragrance</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">SKU</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">On Hand</th>
                <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((p) => {
                const status = STOCK_STATUS(p.stock);
                return (
                  <tr key={p.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-10 h-11 rounded-md object-cover border border-light-outline-variant" />
                        <div>
                          <p className="font-title text-title-sm">{p.name}</p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">{p.size}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant">{p.sku}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${status.tone}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-headline text-headline-sm tabular-nums">{p.stock}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Set stock quantity for ${p.name}`}
                          placeholder={String(p.stock)}
                          value={customStock[p.id] ?? ''}
                          onChange={(e) => setCustomStock((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          className="w-16 h-8 px-2 text-center rounded-lg border border-light-outline-variant bg-light-surface font-mono text-mono-sm focus:border-light-primary focus:ring-0"
                        />
                        <button
                          type="button"
                          onClick={() => handleSetExactStock(p)}
                          className="px-2.5 h-8 rounded-full border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low"
                        >
                          Set
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjust(p, 10)}
                          className="px-3 h-8 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                        >
                          +10 Restock
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}
    </AdminLayout>
  );
}
