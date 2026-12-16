import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Mail,
  HelpCircle,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { submitContactMessage } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import { isValidEmail } from '../../lib/validation';
import type { PublicRoutePath } from '../../lib/routes';

export function ContactPage({
  onNavigate,
  onSubmitComplaint,
}: {
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a clear subject (at least 3 characters).');
      return;
    }
    if (message.trim().length < 10) {
      setError('Message must be at least 10 characters so support staff can assist effectively.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitContactMessage({ name, email, subject, message });
      setSubmittedId(id);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Message Received', 'Your inquiry has been sent to KUST support.', 'success');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
              Contact & Support
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              Get in touch with the KUST Portal Desk
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Use this form for general questions, account access inquiries, or feedback about the KUST University Complaint Management System. Messages are delivered directly to authorized university administrators.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#0F294A] dark:text-blue-400">
                <ShieldCheck className="w-4 h-4" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Submitting a Formal Complaint?
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Formal complaints requiring tracking IDs and departmental investigation should be filed inside your Student Portal so you receive live updates and attachment support.
              </p>
              <button
                type="button"
                onClick={onSubmitComplaint}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F294A] dark:text-blue-400 hover:underline pt-1"
              >
                <span>Open Student Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#0F294A] dark:text-blue-400">
                <Mail className="w-4 h-4" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Official Support Email
                </h2>
              </div>
              <p className="font-mono text-xs text-slate-700 dark:text-slate-300">
                complaints@kust.edu.pk
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#0F294A] dark:text-blue-400">
                <HelpCircle className="w-4 h-4" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Self-Service Resources
                </h2>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-medium pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/faq')}
                  className="text-[#0F294A] dark:text-blue-400 hover:underline"
                >
                  Read FAQ
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/support')}
                  className="text-[#0F294A] dark:text-blue-400 hover:underline"
                >
                  Help & Support
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('/guidelines')}
                  className="text-[#0F294A] dark:text-blue-400 hover:underline"
                >
                  Guidelines
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
            {submittedId ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Message Delivered to KUST Support
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Your inquiry has been logged in our database for administrative review. Reference ID:{' '}
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {submittedId}
                    </span>
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Send Us a Message
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    All fields are required. Your message is stored securely for administrative follow-up.
                  </p>
                </div>

                {error && (
                  <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Hamza Ali"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={200}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@kust.edu.pk"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Account access inquiry or general portal question"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Message
                  </label>
                  <textarea
                    required
                    rows={5}
                    maxLength={4000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your question or assistance request clearly…"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Message…' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
