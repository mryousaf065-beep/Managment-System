import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const prefersReducedMotion = useReducedMotion();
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
        <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 text-emerald-700 border border-emerald-700/20 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-2 max-w-md mx-auto">
          <h3 className="text-xl font-bold font-display text-[#481421]">
            Message Delivered to KUST Support
          </h3>
          <p className="text-sm text-[#716B68] leading-relaxed">
            Your inquiry has been logged for administrative review. Reference ID:{' '}
            <span className="font-mono font-semibold text-[#702333]">
              {submittedId}
            </span>
          </p>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setSubmittedId(null)}
            className="px-4 py-2 rounded-xl border border-[#E9DED6] text-xs font-semibold text-[#292929] hover:bg-[#FAF8F5] hover:border-[#702333]/35 transition-colors"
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
        <h3 className="text-lg font-bold font-display text-[#481421]">
          {heading}
        </h3>
        <p className="text-xs text-[#716B68] mt-1">{subtitle}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#292929]">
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
          <label className="block text-xs font-semibold text-[#292929]">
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
      </motion.div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="space-y-1.5"
      >
        <label className="block text-xs font-semibold text-[#292929]">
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
      </motion.div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="space-y-1.5"
      >
        <label className="block text-xs font-semibold text-[#292929]">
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
      </motion.div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#702333] text-[#FFFFFF] text-sm font-semibold hover:bg-[#481421] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-xs hover:shadow-md disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? 'Sending Message…' : 'Send Message'}</span>
      </button>
    </form>
  );
}
