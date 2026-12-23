import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { OLFACTORY_FAMILIES } from '../data/seed.js';
import { formatPKR } from '../utils/format.js';

export default function SearchModal({ open, onClose }) {
  const { products } = useStore();
  const [query, setQuery] = useState('');
  const [selectedFamily, setSelectedFamily] = useState('All');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Auto-focus & reset filters when opening; lock background scroll while open
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedFamily('All');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = products.filter((p) => p.isActive !== false);
    return active.filter((p) => {
      if (selectedFamily !== 'All' && p.family !== selectedFamily) return false;
      if (!q) return true;
      const notes = [
        ...(p.notes?.top || []),
        ...(p.notes?.heart || []),
        ...(p.notes?.base || []),
      ]
        .join(' ')
        .toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
        p.concentration.toLowerCase().includes(q) ||
        (p.shortDesc || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.badge || '').toLowerCase().includes(q) ||
        notes.includes(q)
      );
    });
  }, [products, query, selectedFamily]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedFamily !== 'All') params.set('family', selectedFamily);
    onClose();
    const qs = params.toString();
    navigate(qs ? `/shop?${qs}` : '/shop');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-background/40 backdrop-blur-[2px] flex items-start justify-center p-4 pt-12 sm:pt-20"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search perfumes"
    >
      <div
        className="w-full max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-xl overflow-hidden animate-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-light-outline-variant"
        >
          <span className="material-symbols-outlined text-light-on-surface-variant text-title-lg" aria-hidden="true">
            search
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by perfume, note (e.g. saffron, cedar, rose), or family…"
            className="flex-1 min-w-0 bg-transparent border-0 p-0 font-body text-body-md sm:text-body-lg text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="p-1 text-light-on-surface-variant hover:text-light-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-md border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0"
          >
            Esc
          </button>
        </form>

        {/* Functional Category Filter Chips */}
        <div className="px-4 py-2.5 bg-light-surface-container-low/60 border-b border-light-outline-variant flex items-center gap-1.5 overflow-x-auto">
          {OLFACTORY_FAMILIES.map((f) => {
            const active = selectedFamily === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFamily(f.id)}
                className={`px-3 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'
                }`}
              >
                {f.id === 'All' ? 'All' : f.name}
              </button>
            );
          })}
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-3">
          {matches.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <span className="material-symbols-outlined text-headline-lg text-light-outline mb-2" aria-hidden="true">
                search_off
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No products found{query.trim() ? ` for “${query.trim()}”` : ''}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Try another keyword or reset the category filter.
              </p>
              {(query || selectedFamily !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedFamily('All');
                    inputRef.current?.focus();
                  }}
                  className="mt-4 px-4 py-1.5 rounded-full border border-light-primary font-label text-label-sm text-light-primary hover:bg-light-surface-container-low"
                >
                  Reset Search
                </button>
              )}
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-light-outline-variant/60">
              {matches.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/product/${p.id}`}
                    onClick={onClose}
                    className="flex items-center gap-3.5 sm:gap-4 p-2.5 rounded-xl hover:bg-light-surface-container-low transition-colors"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-12 h-14 object-cover rounded-lg border border-light-outline-variant shrink-0 bg-light-surface-container-low"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-headline text-headline-sm text-light-on-surface truncate leading-tight">
                        {p.name}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {p.family} · {p.concentration} · {p.size}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-title text-title-sm text-light-on-surface tabular-nums">
                        {formatPKR(p.price)}
                      </p>
                      <p className={`font-label text-label-sm ${p.stock <= 0 ? 'text-light-error' : 'text-success'}`}>
                        {p.stock <= 0 ? 'Out of stock' : 'In stock'}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between">
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {matches.length} result{matches.length === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
          >
            View all in Shop
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
