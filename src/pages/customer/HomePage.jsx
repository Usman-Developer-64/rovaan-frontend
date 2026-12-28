import { Link } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import ScrollReveal from '../../components/ScrollReveal.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { OLFACTORY_FAMILIES } from '../../data/seed.js';

export default function HomePage() {
  const { products } = useStore();
  const activeProducts = products.filter((p) => p.isActive !== false);
  const bestsellers = activeProducts.slice(0, 4);
  const newArrivals = activeProducts.slice(4, 8);
  const families = OLFACTORY_FAMILIES.filter((f) => ['Woody', 'Oriental', 'Floral', 'Citrus'].includes(f.id));

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <ScrollReveal className="lg:col-span-5 flex flex-col gap-5">
            <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
              Small-Batch Botanical Perfumery
            </span>
            <h1 className="font-headline text-display-lg-mobile sm:text-display-md lg:text-display-lg text-light-on-surface text-balance">
              Composed in Quiet Light, Bottled to Linger.
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Discover ROVAAN’s collection of Eau de Parfum and Extrait de Parfum crafted from cold-pressed bergamot, Atlas cedar, and Kashmiri saffron. Order effortlessly with Cash on Delivery.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/shop"
                className="btn-press inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Shop Fragrances
              </Link>
              <Link
                to="/product/cedar-vetiver"
                className="btn-press inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
              >
                Discover Cedar & Vetiver
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-light-outline-variant">
              <div className="flex items-center gap-2 text-light-on-surface-variant">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
                  local_shipping
                </span>
                <span className="font-body text-body-sm">Pay on Delivery (COD)</span>
              </div>
              <div className="flex items-center gap-2 text-light-on-surface-variant">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
                  verified
                </span>
                <span className="font-body text-body-sm">22% Pure Fragrance Oil</span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={120} className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low aspect-[16/10] shadow-sm">
              <img
                src="/images/feac7ba51d.webp"
                alt="ROVAAN botanical perfume flacons on warm travertine stone"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Browse by Olfactory Family */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-12">
        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Browse by Olfactory Family
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Select a scent profile to explore our signature compositions.
              </p>
            </div>
            <Link
              to="/shop"
              className="font-label text-label-lg text-light-primary hover:underline inline-flex items-center gap-1"
            >
              View all {activeProducts.length} perfumes
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {families.map((fam) => (
              <Link
                key={fam.id}
                to={`/shop?family=${encodeURIComponent(fam.id)}`}
                className="btn-press bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-center justify-between gap-3 hover:border-light-primary group"
              >
                <div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface group-hover:text-light-primary transition-colors">
                    {fam.name}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{fam.subtitle}</p>
                </div>
                <span className="material-symbols-outlined text-light-primary text-title-lg transition-transform group-hover:translate-x-1" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Signature Bestsellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                Featured Perfumes
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
                Signature Bestsellers
              </h2>
            </div>
            <Link
              to="/shop"
              className="btn-press inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low w-fit"
            >
              Browse Full Catalog
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {bestsellers.map((product, i) => (
            <ScrollReveal key={product.id} delay={i * 70}>
              <ProductCard product={product} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                  Atelier Releases
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
                  New Arrivals & Top Rated
                </h2>
              </div>
              <Link
                to="/shop?sort=rating"
                className="font-label text-label-lg text-light-primary hover:underline inline-flex items-center gap-1"
              >
                Explore Top Rated
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {newArrivals.map((product, i) => (
              <ScrollReveal key={product.id} delay={i * 70}>
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* Editorial Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <ScrollReveal className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 aspect-[4/3] bg-light-surface-container">
            <img
              src="/images/551974c3b7.webp"
              alt="ROVAAN perfumer blending botanical essences"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col gap-5">
            <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
              The ROVAAN Standard
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Macerated Six Weeks, Delivered to Your Door.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
              Every ROVAAN bottle is blended in small numbered batches and rested in dark glass before hand-bottling. Inspect your sealed parcel at delivery and pay in cash—no upfront card details required.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline w-fit"
            >
              Explore All {activeProducts.length} Fragrances
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* Why Choose ROVAAN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <ScrollReveal className="text-center max-w-xl mx-auto mb-10">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
            The Botanical Promise
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mt-1">
            Why Choose ROVAAN
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: 'verified', title: '100% Original', desc: 'Small-batch fragrances bottled and sealed directly at our atelier.' },
            { icon: 'payments', title: 'Cash on Delivery', desc: 'Pay in cash to the courier when your sealed parcel arrives.' },
            { icon: 'local_shipping', title: 'Free Delivery', desc: 'Complimentary nationwide shipping on orders above PKR 10,000.' },
            { icon: 'science', title: '22% Extrait Oil', desc: 'High-concentration botanical oils macerated for lasting sillage.' },
          ].map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 70}>
              <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-2.5 transition-all hover:border-light-primary hover:-translate-y-0.5">
                <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{item.icon}</span>
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">{item.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </CustomerLayout>
  );
}
