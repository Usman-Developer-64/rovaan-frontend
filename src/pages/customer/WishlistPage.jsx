import { Link } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';

export default function WishlistPage() {
  const { products, wishlist } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-light-outline-variant pb-6">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
              Saved Editions
            </span>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
              My Wishlist
            </h1>
          </div>
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            {savedProducts.length} saved fragrance{savedProducts.length === 1 ? '' : 's'}
          </span>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl py-16 px-6 text-center flex flex-col items-center gap-4">
            <span className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                favorite_border
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Your Wishlist is Empty
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Tap the heart icon on any perfume to save it for later.
              </p>
            </div>
            <Link
              to="/shop"
              className="px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </CustomerLayout>
  );
}
