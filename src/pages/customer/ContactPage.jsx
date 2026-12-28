import { useState } from 'react';
import CustomerLayout from '../../components/CustomerLayout.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { isValidEmail } from '../../utils/format.js';

const FAQS = [
  {
    q: 'How does Cash on Delivery (COD) work?',
    a: 'Place your order without entering any card details. Our concierge confirms your order, dispatches your sealed parcel, and you pay the exact amount in cash to the courier upon delivery.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Orders in Lahore, Karachi, and Islamabad arrive within 2–3 working days. Nationwide delivery takes 3–5 working days.',
  },
  {
    q: 'Are ROVAAN perfumes authentic and long-lasting?',
    a: 'Yes. Every fragrance is formulated at our atelier with 18%–26% botanical oil concentration and macerated for six weeks before bottling.',
  },
  {
    q: 'Can I return or exchange an unopened bottle?',
    a: 'Unopened, sealed bottles may be exchanged within 14 days of delivery. Contact our concierge with your Order ID.',
  },
];

export default function ContactPage() {
  const { submitContactMessage } = useStore();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [openFaq, setOpenFaq] = useState(0);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!form.email.trim()) next.email = 'Email address is required.';
    else if (!isValidEmail(form.email)) next.email = 'Valid email is required.';
    if (!form.message.trim()) next.message = 'Please enter your message.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSending(true);
    try {
      await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      showToast('Your message has been sent to our concierge.', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to send message. Please try again.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <CustomerLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="mb-10">
          <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
            Concierge Desk
          </span>
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
            Contact Us
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant mt-2 max-w-2xl">
            Have a question about fragrance notes, gifting, or an existing COD order? Our atelier team responds within one business day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-4">
            {sent && (
              <div className="p-4 rounded-xl bg-success-container text-on-success-container font-body text-body-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span>
                Thank you for reaching out. Our concierge will reply shortly.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-sm mb-1">Full Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
                />
                {errors.name && <p className="text-body-sm text-light-error mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">Email Address *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
                />
                {errors.email && <p className="text-body-sm text-light-error mt-1">{errors.email}</p>}
              </div>
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Subject (Optional)</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Order RVN-1048 inquiry"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Message *</label>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How may we assist you?"
                className="w-full rounded-lg border-light-outline-variant bg-light-surface focus:border-light-primary focus:ring-0"
              />
              {errors.message && <p className="text-body-sm text-light-error mt-1">{errors.message}</p>}
            </div>
            <button
              type="submit"
              disabled={sending}
              className="px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors w-fit disabled:opacity-60"
            >
              {sending ? 'Sending…' : 'Send Message'}
            </button>
          </form>

          {/* Info & FAQ */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-light-on-surface">Atelier Details</h2>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">location_on</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  42-B, MM Alam Road, Gulberg III, Lahore, Pakistan
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">mail</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">concierge@rovaan.pk</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">call</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">+92 42 3578 9012</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">schedule</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">Mon – Sat: 9:00 AM – 7:00 PM PKT</p>
              </div>
            </div>

            <div id="faq" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6">
              <h2 className="font-headline text-headline-sm text-light-on-surface mb-4">Frequently Asked</h2>
              <div className="divide-y divide-light-outline-variant">
                {FAQS.map((item, idx) => (
                  <div key={item.q} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-2 text-left font-title text-title-sm text-light-on-surface"
                    >
                      <span>{item.q}</span>
                      <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                        {openFaq === idx ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>
                    {openFaq === idx && (
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-2">{item.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
