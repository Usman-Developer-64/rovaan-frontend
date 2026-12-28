import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { ProductGridSkeleton } from '../../components/LoadingUI.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { OLFACTORY_FAMILIES } from '../../data/seed.js';

export default function ShopPage() {
  const { products, productsLoading, productsError, refreshProducts } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [family, setFamily] = useState(searchParams.get('family') || 'All');
  const [concentration, setConcentration] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');

  const clearFilters = () => {
    setQuery('');
    setFamily('All');
    setConcentration('All');
    setInStockOnly(false);
    setMaxPrice(10000);
    setSort('featured');
    setSearchParams({});
  };

  const handleFamilySelect = (nextFamily) => {
    setFamily(nextFamily);
    const next = new URLSearchParams(searchParams);
    if (nextFamily === 'All') next.delete('family');
    else next.set('family', nextFamily);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (p.isActive === false) return false;
      if (family !== 'All' && p.family !== family) return false;
      if (concentration !== 'All' && p.concentration !== concentration) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (p.price > maxPrice) return false;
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
        p.shortDesc.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        notes.includes(q)
      );
    });

    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, query, family, concentration, inStockOnly, maxPrice, sort]);

  const hasActiveFilters =
    query.trim() !== '' ||
    family !== 'All' ||
    concentration !== 'All' ||
    inStockOnly ||
    maxPrice < 10000;

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-light-outline-variant">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
              The Atelier Catalog
            </span>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
              Shop Fragrances
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Explore small-batch Eau de Parfum and Extrait de Parfum creations with Cash on Delivery.
            </p>
          </div>
          <p className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            Showing {filtered.length} of {products.filter((p) => p.isActive !== false).length} perfumes
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="py-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="lg:col-span-5 relative">
              <span
                className="material-symbols-outlined text-light-outline text-title-lg absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search perfume, note (oud, cedar, rose), or SKU…"
                aria-label="Search fragrances"
                className="w-full pl-11 pr-10 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search text"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              )}
            </div>

            {/* Concentration Filter */}
            <div className="lg:col-span-3">
              <select
                value={concentration}
                onChange={(e) => setConcentration(e.target.value)}
                aria-label="Filter by concentration"
                className="w-full px-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0"
              >
                <option value="All">All Concentrations</option>
                <option value="Eau de Parfum">Eau de Parfum</option>
                <option value="Extrait de Parfum">Extrait de Parfum</option>
              </select>
            </div>

            {/* Sort */}
            <div className="lg:col-span-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="w-full px-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0"
              >
                <option value="featured">Sort: Featured</option>
                <option value="rating">Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A–Z</option>
              </select>
            </div>

            {/* In Stock Toggle */}
            <label className="lg:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest cursor-pointer select-none hover:border-light-primary transition-colors">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span className="font-label text-label-md text-light-on-surface whitespace-nowrap">
                In Stock Only
              </span>
            </label>
          </div>

          {/* Family Chips + Max Price */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {OLFACTORY_FAMILIES.map((f) => {
                const active = family === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleFamilySelect(f.id)}
                    className={`px-4 py-2 rounded-full font-label text-label-md transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'
                    }`}
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                <span>Max: <strong className="text-light-on-surface tabular-nums">PKR {maxPrice.toLocaleString('en-US')}</strong></span>
                <input
                  type="range"
                  min={3000}
                  max={10000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-28 sm:w-36 accent-[#012D1D]"
                />
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Product Grid, Skeleton, Error, or Empty State */}
        {productsLoading && products.length === 0 ? (
          <ProductGridSkeleton count={8} />
        ) : productsError && products.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl py-16 px-6 text-center flex flex-col items-center gap-4 my-4">
            <span className="w-16 h-16 rounded-full bg-light-error-container text-light-on-error-container inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                cloud_off
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Unable to Load Fragrances
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-md">
                {productsError}
              </p>
            </div>
            <button
              type="button"
              onClick={refreshProducts}
              className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl py-16 px-6 text-center flex flex-col items-center gap-4 my-4">
            <span className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-on-surface-variant inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                search_off
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                No Products Found
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-md">
                We couldn&apos;t find any fragrances matching your current search or filter selection. Try adjusting your filters or exploring the full collection.
              </p>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {filtered.map((product, i) => (
              <ScrollReveal key={product.id} delay={(i % 4) * 60}>
                <ProductCard product={product} priority={i < 4} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </CustomerLayout>
  );
}
