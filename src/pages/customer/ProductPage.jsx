import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { ImageWithLoader } from '../../components/LoadingUI.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatPKR } from '../../utils/format.js';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    products,
    getCartQty,
    addToCart,
    updateCartQty,
    toggleWishlist,
    isWishlisted,
    fetchReviews,
    addReview,
    user,
  } = useStore();
  const { showToast } = useToast();

  const product = useMemo(
    () => products.find((p) => p.id === id) || products[0],
    [products, id]
  );

  const inCartQty = product ? getCartQty(product.id) : 0;
  const gallery = product?.gallery?.length ? product.gallery : product ? [product.image] : [];
  const [selectedImg, setSelectedImg] = useState(gallery[0]);
  const [pendingQty, setPendingQty] = useState(1);
  const [qtyError, setQtyError] = useState('');

  // Reviews from backend
  const [productReviews, setProductReviews] = useState([]);
  const [reviewAuthor, setReviewAuthor] = useState(user?.name || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedImg(product?.gallery?.[0] || product?.image);
    setQtyError('');
    setPendingQty(1);
    if (!product) return;
    fetchReviews(product.id)
      .then((data) => setProductReviews(Array.isArray(data) ? data : []))
      .catch(() => setProductReviews([]));
  }, [product?.id, fetchReviews]);

  useEffect(() => {
    if (user?.name && !reviewAuthor) setReviewAuthor(user.name);
  }, [user?.name]);

  if (!product) {
    return (
      <CustomerLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="font-headline text-headline-lg text-light-on-surface">Product Not Found</h1>
          <Link to="/shop" className="inline-block mt-6 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md">
            Back to Shop
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  const activeImage = gallery.includes(selectedImg) ? selectedImg : gallery[0];
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const displayedQty = inCartQty > 0 ? inCartQty : pendingQty;

  const related = products
    .filter((p) => p.id !== product.id && p.isActive !== false)
    .sort((a, b) => (a.family === product.family ? -1 : b.family === product.family ? 1 : 0))
    .slice(0, 4);

  // Live + / - synced directly with the cart when already in bag!
  const handleQtyChange = (next) => {
    setQtyError('');
    if (inCartQty > 0) {
      const res = updateCartQty(product.id, next);
      if (!res.ok) {
        setQtyError(res.error);
        showToast(res.error, 'warning');
      } else if (res.removed) {
        setPendingQty(1);
        showToast(`Removed ${product.name} from bag.`, 'info');
      }
    } else {
      if (next < 1) {
        setPendingQty(1);
        return;
      }
      if (next > product.stock && product.stock > 0) {
        setQtyError(`Only ${product.stock} bottle${product.stock === 1 ? '' : 's'} currently available.`);
        setPendingQty(product.stock);
        return;
      }
      setPendingQty(next);
    }
  };

  const handleAddToCart = () => {
    const res = addToCart(product.id, pendingQty);
    if (res.ok) {
      showToast(`${pendingQty} × ${product.name} added to your bag.`, 'success');
    } else {
      setQtyError(res.error);
      showToast(res.error, 'warning');
    }
  };

  const handleBuyNow = () => {
    if (inCartQty <= 0) {
      const res = addToCart(product.id, pendingQty);
      if (!res.ok) {
        setQtyError(res.error);
        showToast(res.error, 'warning');
        return;
      }
    }
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      showToast('Please enter your name and review comment.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const created = await addReview(product.id, {
        author: reviewAuthor,
        rating: reviewRating,
        comment: reviewComment,
      });
      setProductReviews((prev) => [created, ...prev]);
      setReviewComment('');
      showToast('Thank you for sharing your review.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-body text-body-sm text-light-on-surface-variant mb-6">
          <Link to="/home" className="hover:text-light-primary">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-light-primary">Shop</Link>
          <span>/</span>
          <span className="text-light-on-surface">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
              <ImageWithLoader
                src={activeImage}
                alt={product.name}
                loading="eager"
                fetchPriority="high"
                containerClassName="w-full h-full"
                className="w-full h-full object-cover"
              />
            </div>
            {gallery.length > 1 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImg(img)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      activeImage === img ? 'border-light-primary scale-[0.98]' : 'border-light-outline-variant hover:border-light-outline'
                    }`}
                  >
                    <ImageWithLoader
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                {product.family} · {product.concentration}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">{product.sku}</span>
            </div>

            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                {formatPKR(product.price)}
              </p>
              <span className="inline-flex items-center gap-1 font-body text-body-md text-light-on-surface-variant tabular-nums">
                <span className="material-symbols-outlined icon-filled text-accent text-title-md" aria-hidden="true">star</span>
                {Number(product.rating).toFixed(1)} ({product.reviewsCount + productReviews.length} reviews)
              </span>
              <span
                className={`px-3 py-1 rounded-full font-label text-label-sm ${
                  outOfStock
                    ? 'bg-light-error-container text-light-on-error-container'
                    : product.stock <= 6
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {outOfStock ? 'Out of Stock' : product.stock <= 6 ? `Only ${product.stock} left` : `In Stock (${product.stock})`}
              </span>
            </div>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {product.description}
            </p>

            {/* Quick specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-light-outline-variant">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Volume</p>
                <p className="font-title text-title-sm text-light-on-surface mt-0.5">{product.size}</p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Oil Conc.</p>
                <p className="font-title text-title-sm text-light-on-surface mt-0.5">{product.oilPercent || '22%'}</p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Longevity</p>
                <p className="font-title text-title-sm text-light-on-surface mt-0.5">{product.longevity || '8–10 Hours'}</p>
              </div>
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant uppercase">Season</p>
                <p className="font-title text-title-sm text-light-on-surface mt-0.5">{product.season || 'All Seasons'}</p>
              </div>
            </div>

            {/* Live Cart-Synced Quantity & Actions */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-light-outline-variant rounded-full bg-light-surface-container-lowest">
                  <button
                    type="button"
                    disabled={outOfStock || (!inCartQty && pendingQty <= 1)}
                    onClick={() => handleQtyChange(displayedQty - 1)}
                    aria-label="Decrease quantity"
                    className="btn-press w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-light-surface-container-low disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {inCartQty === 1 ? 'delete_outline' : 'remove'}
                    </span>
                  </button>
                  <span className="w-10 text-center font-title text-title-md tabular-nums">{displayedQty}</span>
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => handleQtyChange(displayedQty + 1)}
                    aria-label="Increase quantity"
                    className="btn-press w-11 h-11 inline-flex items-center justify-center rounded-full hover:bg-light-surface-container-low disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
                  </button>
                </div>

                {inCartQty > 0 ? (
                  <Link
                    to="/cart"
                    className="btn-press flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
                    In Bag ({inCartQty}) · View Bag
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={handleAddToCart}
                    className="btn-press flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
                    {outOfStock ? 'Out of Stock' : 'Add to Bag'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const added = toggleWishlist(product.id);
                    showToast(added ? 'Saved to wishlist.' : 'Removed from wishlist.', 'info');
                  }}
                  aria-label="Toggle wishlist"
                  className={`btn-press w-12 h-12 rounded-full border inline-flex items-center justify-center ${
                    wishlisted
                      ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                      : 'border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className={`material-symbols-outlined text-title-lg ${wishlisted ? 'icon-filled' : ''}`} aria-hidden="true">
                    {wishlisted ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
              </div>

              {inCartQty > 0 && (
                <p className="font-body text-body-sm text-success flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">check_circle</span>
                  Quantity updates your shopping bag automatically.
                </p>
              )}

              {qtyError && (
                <p className="font-body text-body-sm text-light-error flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">error</span>
                  {qtyError}
                </p>
              )}

              {!outOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="btn-press w-full py-3 rounded-full border border-light-primary text-light-primary font-label text-label-lg hover:bg-light-surface-container-low"
                >
                  Buy Now with Cash on Delivery
                </button>
              )}
            </div>

            {/* Olfactory Pyramid */}
            {product.notes && (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                <h2 className="font-headline text-headline-sm text-light-on-surface">Olfactory Pyramid</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Top Notes', items: product.notes.top || [] },
                    { label: 'Heart Notes', items: product.notes.heart || [] },
                    { label: 'Base Notes', items: product.notes.base || [] },
                  ].map((tier) => (
                    <div key={tier.label}>
                      <p className="font-label text-label-sm uppercase text-light-secondary">{tier.label}</p>
                      <p className="font-body text-body-sm text-light-on-surface mt-1">
                        {tier.items.join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-16 pt-12 border-t border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <h2 className="font-headline text-headline-md text-light-on-surface">Write a Review</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1 mb-5">
              Share your experience with {product.name}.
            </p>
            <form onSubmit={handleReviewSubmit} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">Your Name</label>
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="e.g. Ayesha K."
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setReviewRating(n)} aria-label={`Rate ${n} stars`} className="p-0.5">
                      <span className={`material-symbols-outlined text-title-lg ${n <= reviewRating ? 'icon-filled text-accent' : 'text-light-outline-variant'}`} aria-hidden="true">
                        star
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">Review</label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How did the notes wear on your skin?"
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface font-body text-body-md focus:border-light-primary focus:ring-0"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="btn-press px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 w-fit"
              >
                {submittingReview ? 'Posting…' : 'Post Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Customer Impressions ({productReviews.length})
            </h2>
            {productReviews.length === 0 ? (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-8 text-center">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Be the first to share your thoughts on {product.name}.
                </p>
              </div>
            ) : (
              productReviews.map((r) => (
                <article key={r.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm text-light-on-surface">{r.author}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{r.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <span key={i} className="material-symbols-outlined icon-filled text-accent text-body-md" aria-hidden="true">star</span>
                    ))}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">{r.comment}</p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-16 pt-12 border-t border-light-outline-variant">
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-8">
            You May Also Appreciate
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </section>
    </CustomerLayout>
  );
}
