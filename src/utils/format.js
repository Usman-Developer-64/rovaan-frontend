export function formatPKR(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-US')}`;
}

export function formatDate(isoOrString) {
  if (!isoOrString) return '';
  const d = new Date(isoOrString);
  if (Number.isNaN(d.getTime())) return isoOrString;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 14;
}

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-warning-container text-on-warning-container',
  Confirmed: 'bg-success-container text-on-success-container',
  Processing: 'bg-info-container text-on-info-container',
  Packed: 'bg-info-container text-on-info-container',
  Shipped: 'bg-info-container text-on-info-container',
  'Out for Delivery': 'bg-info-container text-on-info-container',
  Delivered: 'bg-success-container text-on-success-container',
  Cancelled: 'bg-light-error-container text-light-on-error-container',
};

export const STOCK_STATUS = (stock) => {
  if (stock <= 0) return { label: 'Out of Stock', tone: 'bg-light-error-container text-light-on-error-container' };
  if (stock <= 6) return { label: `Low Stock (${stock})`, tone: 'bg-warning-container text-on-warning-container' };
  return { label: 'In Stock', tone: 'bg-success-container text-on-success-container' };
};

export const SHIPPING_THRESHOLD = 10000;
export const FLAT_SHIPPING_FEE = 350;

export const PROMO_CODES = {
  ROVAAN10: { type: 'percent', value: 10, label: '10% off your order' },
  ATELIER15: { type: 'percent', value: 15, label: '15% VIP atelier savings' },
  WELCOME500: { type: 'fixed', value: 500, label: 'PKR 500 welcome gift' },
};

export const ATELIER_IMAGES = [
  { url: '/images/d4b440f2db.webp', label: 'Cedar Flacon' },
  { url: '/images/28d66e0911.webp', label: 'Saffron Oud Bottle' },
  { url: '/images/9e649ae7ec.webp', label: 'Neroli Glass' },
  { url: '/images/56fce3cab7.webp', label: 'Velvet Iris' },
  { url: '/images/0d6116e02f.webp', label: 'Ambergris Extrait' },
  { url: '/images/f82a015af6.webp', label: 'Damask Rose' },
  { url: '/images/85362d0f6b.webp', label: 'Fig & Tonka' },
  { url: '/images/3213917d2d.webp', label: 'Smoked Bergamot' },
  { url: '/images/410a14aa6d.webp', label: 'Atelier Reserve' },
  { url: '/images/7f2275ea14.webp', label: 'Botanical Essence' },
  { url: '/images/b8d5330b0a.webp', label: 'Evening Study' },
  { url: '/images/feac7ba51d.webp', label: 'Travertine Duo' },
  { url: '/images/551974c3b7.webp', label: 'Perfumer Bench' },
  { url: '/images/acc0df9bac.webp', label: 'Minimalist Bottle' },
  { url: '/images/b58bc52db1.webp', label: 'Warm Amber Study' },
];
