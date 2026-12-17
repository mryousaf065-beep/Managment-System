import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { submitContactMessage } from '../../services/firestoreService';
import { useToast } from '../../context/ToastContext';
import { isValidEmail } from '../../lib/validation';

export function ContactInquiryForm({
  heading = 'Send Us a Message',
  subtitle = 'All fields are required. Your message is stored securely for administrative follow-up.',
}: {
  heading?: string;
  subtitle?: string;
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

  if (submittedId) {
    return (
      <div className="py-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-700/20 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-2 max-w-md mx-auto">
          <h3 className="text-xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
            Message Delivered to KUST Support
          </h3>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
            Your inquiry has been logged for administrative review. Reference ID:{' '}
            <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B]">
              {submittedId}
            </span>
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setSubmittedId(null)}
            className="px-4 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#F5F1E7] dark:hover:bg-[#1E2E27]"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h3 className="text-lg font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
          {heading}
        </h3>
        <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] mt-1">{subtitle}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
            Full Name
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hamza Ali"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
            Email Address
          </label>
          <input
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@kust.edu.pk"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
          Subject
        </label>
        <input
          type="text"
          required
          maxLength={200}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Account access inquiry or general portal question"
          className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
          Message
        </label>
        <textarea
          required
          rows={4}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your question or assistance request clearly…"
          className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? 'Sending Message…' : 'Send Message'}</span>
      </button>
    </form>
  );
}
