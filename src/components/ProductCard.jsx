import { Link } from 'react-router-dom';
import { ImageWithLoader } from './LoadingUI.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatPKR } from '../utils/format.js';

export default function ProductCard({ product, priority = false }) {
  const { addToCart, getCartQty, updateCartQty, toggleWishlist, isWishlisted } = useStore();
  const { showToast } = useToast();
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 6;
  const inCartQty = getCartQty(product.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    const res = addToCart(product.id, 1);
    if (res.ok) showToast(res.message, 'success');
    else showToast(res.error, 'warning');
  };

  const handleStep = (e, nextQty) => {
    e.preventDefault();
    const res = updateCartQty(product.id, nextQty);
    if (!res.ok) showToast(res.error, 'warning');
    else if (res.removed) showToast(`Removed ${product.name} from bag.`, 'info');
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    const added = toggleWishlist(product.id);
    showToast(
      added ? `Saved ${product.name} to wishlist.` : `Removed ${product.name} from wishlist.`,
      'info'
    );
  };

  const badgeLabel = outOfStock
    ? 'Out of Stock'
    : lowStock
    ? `Only ${product.stock} left`
    : product.badge;

  const badgeTone = outOfStock
    ? 'bg-light-error-container text-light-on-error-container'
    : lowStock
    ? 'bg-warning-container text-on-warning-container'
    : product.badge === 'Top Rated' || product.badge === 'Bestseller'
    ? 'bg-light-primary text-light-on-primary'
    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant';

  return (
    <article className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:border-light-primary hover:-translate-y-1 hover:shadow-md">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[3/4] bg-light-surface-container-low overflow-hidden block"
      >
        <ImageWithLoader
          src={product.image}
          alt={`${product.name} ${product.concentration}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          containerClassName="w-full h-full"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {badgeLabel && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full font-label text-label-sm ${badgeTone}`}
          >
            {badgeLabel}
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-light-secondary uppercase tracking-wide">
            {product.family} · {product.size}
          </span>
          <span className="inline-flex items-center gap-0.5 font-body text-body-sm text-light-on-surface-variant tabular-nums">
            <span className="material-symbols-outlined icon-filled text-accent text-body-md" aria-hidden="true">
              star
            </span>
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="font-headline text-headline-sm text-light-on-surface hover:text-light-primary leading-snug transition-colors"
        >
          {product.name}
        </Link>

        <p className="font-body text-body-sm text-light-on-surface-variant flex-1 line-clamp-2">
          {product.shortDesc}
        </p>

        <p className="font-title text-title-md text-light-on-surface tabular-nums pt-1">
          {formatPKR(product.price)}
        </p>
      </div>

      <footer className="px-4 pb-4 pt-1 flex items-center gap-2">
        {inCartQty > 0 && !outOfStock ? (
          <div
            className="flex-1 h-10 inline-flex items-center justify-between rounded-full bg-light-primary text-light-on-primary px-1 animate-modal"
            aria-label={`Quantity in bag for ${product.name}`}
          >
            <button
              type="button"
              onClick={(e) => handleStep(e, inCartQty - 1)}
              aria-label={`Decrease quantity of ${product.name}`}
              className="btn-press w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                {inCartQty === 1 ? 'delete_outline' : 'remove'}
              </span>
            </button>
            <span className="font-label text-label-md tabular-nums px-2">{inCartQty}</span>
            <button
              type="button"
              onClick={(e) => handleStep(e, inCartQty + 1)}
              aria-label={`Increase quantity of ${product.name}`}
              className="btn-press w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">add</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock}
            className={`btn-press flex-1 h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-full font-label text-label-md ${
              outOfStock
                ? 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              {outOfStock ? 'block' : 'shopping_bag'}
            </span>
            <span>{outOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`btn-press inline-flex items-center justify-center w-10 h-10 rounded-full border shrink-0 ${
            wishlisted
              ? 'border-light-primary bg-light-surface-container-low text-light-primary'
              : 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-md ${wishlisted ? 'icon-filled' : ''}`}
            aria-hidden="true"
          >
            {wishlisted ? 'favorite' : 'favorite_border'}
          </span>
        </button>
      </footer>
    </article>
  );
}
