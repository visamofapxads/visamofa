import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { useSite } from '../context/SiteContext';
import api from '../services/api';

const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, 'Please enter a subject.'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.'),
  website: z.string().max(0).optional(), // Honeypot
});

export default function ContactPage() {
  const { settings, socialLinks } = useSite();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitted(false);
    try {
      await api.post('/contact', values);
      setSubmitted(true);
      reset();
    } catch (err) {
      setServerError(err.response?.data?.error || 'Failed to send your message. Please try again.');
    }
  };

  return (
    <PublicLayout pageSlug="contact">
      <div className="bg-navy-50 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Contact Support
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-navy-500">
            Have a question about a visa verification record or need institutional assistance? Reach
            our team directly.
          </p>
        </div>
      </div>

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Information */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Office & Support Channels
              </h2>
              <p className="mt-2 text-sm text-navy-500">
                Our verification specialists respond to inquiries during standard business hours.
              </p>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                  <div>
                    <dt className="font-semibold text-navy-900">Email</dt>
                    <dd className="text-navy-600">{settings.contact_email}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                  <div>
                    <dt className="font-semibold text-navy-900">Phone</dt>
                    <dd className="text-navy-600">{settings.contact_phone}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                  <div>
                    <dt className="font-semibold text-navy-900">Office Address</dt>
                    <dd className="text-navy-600">{settings.office_address}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                  <div>
                    <dt className="font-semibold text-navy-900">Business Hours</dt>
                    <dd className="text-navy-600">{settings.business_hours}</dd>
                  </div>
                </div>
              </dl>

              {socialLinks.length > 0 && (
                <div className="mt-8 border-t border-navy-200/70 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                    Connect With Us
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {socialLinks.map((s) => (
                      <a
                        key={s.id}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-navy-200 bg-white px-3 py-1.5 text-xs font-medium text-navy-700 transition hover:border-brand-blue hover:text-brand-blue"
                      >
                        {s.platform}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {settings.map_embed_url && (
              <div className="overflow-hidden rounded-2xl border border-navy-100 shadow-card">
                <iframe
                  title="Office Location Map"
                  src={settings.map_embed_url}
                  className="h-60 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card sm:p-10">
              <h2 className="font-display text-2xl font-bold text-navy-900">Send a Message</h2>
              <p className="mt-1.5 text-sm text-navy-500">
                Complete the form below and our team will get back to you promptly.
              </p>

              {submitted && (
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">Message Sent</p>
                    <p>Thank you for contacting us. Your inquiry has been logged.</p>
                  </div>
                </div>
              )}

              {serverError && (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  {...register('website')}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      {...register('full_name')}
                      className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    {errors.full_name && (
                      <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="jane@company.com"
                      {...register('email')}
                      className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                      Phone Number <span className="font-normal text-navy-400">(Optional)</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="+1 555 0100"
                      {...register('phone')}
                      className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                      Subject
                    </label>
                    <input
                      type="text"
                      placeholder="Document Verification Inquiry"
                      {...register('subject')}
                      className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    {errors.subject && (
                      <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-navy-800">Message</label>
                  <textarea
                    rows={5}
                    placeholder="How can our team assist you?"
                    {...register('message')}
                    className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue-dark disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
