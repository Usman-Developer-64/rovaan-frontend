import { useEffect, useRef, useState } from 'react';

function optimizeCloudinaryUrl(src) {
  if (!src || typeof src !== 'string') return src;
  if (src.includes('res.cloudinary.com') && src.includes('/upload/') && !src.includes('/upload/f_auto')) {
    return src.replace('/upload/', '/upload/f_auto,q_auto/');
  }
  return src;
}

export function ProductImageSkeleton({ className = 'aspect-[3/4] w-full' }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-lg ${className}`}
    />
  );
}

export function ImageWithLoader({
  src,
  alt = '',
  className = '',
  containerClassName = '',
  loading = 'lazy',
  fetchPriority,
  decoding = 'async',
  aspectClassName = '',
  sizes,
  srcSet,
  allowRetry = true,
}) {
  const resolvedSrc = optimizeCloudinaryUrl(src);
  const imgRef = useRef(null);
  const [status, setStatus] = useState(resolvedSrc ? 'loading' : 'error'); // 'loading' | 'loaded' | 'error'
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!resolvedSrc) {
      setStatus('error');
      return;
    }
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus('loaded');
    } else {
      setStatus('loading');
    }
  }, [resolvedSrc, attempt]);

  const imgSrc =
    attempt > 0 && resolvedSrc && !resolvedSrc.startsWith('data:')
      ? `${resolvedSrc}${resolvedSrc.includes('?') ? '&' : '?'}retry=${attempt}`
      : resolvedSrc;

  return (
    <div
      className={`relative overflow-hidden bg-light-surface-container-low ${aspectClassName} ${containerClassName}`}
      aria-busy={status === 'loading'}
    >
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer"
        />
      )}

      {status === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3 text-center bg-light-surface-container-low text-light-on-surface-variant">
          <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
            image_not_supported
          </span>
          <span className="font-body text-body-sm text-light-outline">Image unavailable</span>
          {allowRetry && resolvedSrc && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setAttempt((a) => a + 1);
              }}
              className="mt-1 px-2.5 py-1 rounded-full border border-light-outline-variant bg-white font-label text-label-sm text-light-primary hover:bg-light-surface-container-low"
            >
              Retry
            </button>
          )}
        </div>
      ) : (
        <img
          ref={imgRef}
          src={imgSrc}
          alt={alt}
          loading={loading}
          decoding={decoding}
          sizes={sizes}
          srcSet={srcSet}
          {...(fetchPriority ? { fetchpriority: fetchPriority } : {})}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`${className} transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden flex flex-col h-full"
    >
      <div className="aspect-[3/4] skeleton-shimmer w-full" />
      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <div className="h-3 w-1/2 rounded skeleton-shimmer" />
        <div className="h-5 w-4/5 rounded skeleton-shimmer" />
        <div className="h-3.5 w-full rounded skeleton-shimmer" />
        <div className="h-5 w-1/3 rounded skeleton-shimmer mt-1" />
      </div>
      <div className="px-4 pb-4 flex items-center gap-2">
        <div className="flex-1 h-10 rounded-full skeleton-shimmer" />
        <div className="w-10 h-10 rounded-full skeleton-shimmer shrink-0" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading fragrances"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading table data"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden"
    >
      <div className="bg-light-surface-container-low border-b border-light-outline-variant px-4 py-3 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, c) => (
          <div key={c} className="h-3.5 rounded skeleton-shimmer" />
        ))}
      </div>
      <div className="divide-y divide-light-outline-variant">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-4 py-3.5 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((_, c) => (
              <div key={c} className="h-4 rounded skeleton-shimmer" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-label="Loading dashboard" className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
            <div className="h-4 w-1/2 rounded skeleton-shimmer" />
            <div className="h-8 w-2/3 rounded skeleton-shimmer" />
            <div className="h-3 w-1/3 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
      <TableSkeleton rows={5} columns={5} />
    </div>
  );
}

export function PageSectionSkeleton({ lines = 4 }) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading section" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-3">
      <div className="h-6 w-1/3 rounded skeleton-shimmer" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-4 rounded skeleton-shimmer" style={{ width: `${95 - i * 10}%` }} />
      ))}
    </div>
  );
}

export function ButtonLoadingSpinner({ className = 'w-4 h-4' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
    />
  );
}

export function InlineLoader({ label = 'Loading…' }) {
  return (
    <span role="status" aria-live="polite" className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant">
      <ButtonLoadingSpinner className="w-4 h-4 text-light-primary" />
      <span>{label}</span>
    </span>
  );
}

export function FullPageLoader({ label = 'Loading ROVAAN…' }) {
  return (
    <div role="status" aria-live="polite" className="min-h-screen bg-light-surface flex flex-col items-center justify-center gap-3 p-6">
      <span className="material-symbols-outlined text-headline-lg text-light-primary animate-pulse" aria-hidden="true">
        spa
      </span>
      <p className="font-body text-body-sm text-light-on-surface-variant">{label}</p>
    </div>
  );
}