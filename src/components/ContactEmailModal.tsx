import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageSquare,
  Send,
  User,
  X,
} from 'lucide-react';
import { FormCaptcha } from './FormCaptcha';

export const CONTACT_EMAIL = 'ishapcha770@gmail.com';

const SUBJECT_PRESETS = [
  'Luach Calendar Studio — General Question / Feedback',
  'Community Calendar Customization & Printing Inquiry',
  'Zmanim & Halachic Times Question',
  'Yahrzeit / Custom Events Question',
  'Feature Request or Bug Report',
];

export interface ContactEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  orgName?: string;
  locationName?: string;
  onNotify?: (msg: string) => void;
}

export function ContactEmailModal({
  isOpen,
  onClose,
  orgName,
  locationName,
  onNotify,
}: ContactEmailModalProps) {
  const [senderName, setSenderName] = useState<string>('');
  const [senderEmail, setSenderEmail] = useState<string>('');
  const [subject, setSubject] = useState<string>(SUBJECT_PRESETS[0]);
  const [message, setMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [captchaVerified, setCaptchaVerified] = useState<boolean>(false);
  const [captchaResetSignal, setCaptchaResetSignal] = useState<number>(0);
  const [formWarning, setFormWarning] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCaptchaVerified(false);
      setFormWarning(null);
      setCaptchaResetSignal((n) => n + 1);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const senderMeta = [
    senderName.trim() ? `From: ${senderName.trim()}` : '',
    senderEmail.trim() ? `Reply-To: ${senderEmail.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const contextFooter = [
    orgName ? `Calendar: ${orgName}` : '',
    locationName ? `Location: ${locationName}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const bodyParts = [
    senderMeta,
    message.trim(),
    contextFooter ? `---\n${contextFooter}` : '',
  ].filter(Boolean);

  const fullBody = bodyParts.join('\n\n');

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(fullBody)}`;

  const gmailComposeHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    CONTACT_EMAIL
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      onNotify?.(`Copied ${CONTACT_EMAIL} to clipboard`);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify?.(`Contact email: ${CONTACT_EMAIL}`);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaVerified) {
      setFormWarning('Please complete the CAPTCHA verification above before sending.');
      return;
    }
    setFormWarning(null);
    onNotify?.(`Opening email client to ${CONTACT_EMAIL}`);
    window.location.href = mailtoHref;
  };

  const handleGmailClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!captchaVerified) {
      e.preventDefault();
      setFormWarning('Please complete the CAPTCHA verification above before opening Gmail.');
      return;
    }
    setFormWarning(null);
    onNotify?.(`Opening Gmail compose to ${CONTACT_EMAIL}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-lg rounded-2xl border border-border bg-card p-5 text-foreground shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Mail className="size-5" />
            </div>
            <div>
              <h2
                id="contact-modal-title"
                className="font-display text-base font-semibold text-foreground sm:text-lg"
              >
                Contact Luach Studio
              </h2>
              <p className="text-xs text-muted-foreground">
                Send an email directly to{' '}
                <span className="font-mono font-semibold text-primary">{CONTACT_EMAIL}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Direct Email Address & 1-Click Copy */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/[0.05] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <Mail className="size-4 shrink-0 text-primary" />
            <span className="truncate font-mono text-xs font-bold text-primary sm:text-sm">
              {CONTACT_EMAIL}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-accent whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5 text-primary" />
                <span>Copy Email</span>
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSubmitForm} className="mt-4 flex flex-col gap-3">
          {/* Sender Name & Email */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-foreground">
                <User className="size-3 text-primary" />
                <span>Your Name</span>
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g., Rabbi David Cohen"
                className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground">
                Your Email (Optional)
              </label>
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Subject Selector & Custom Subject Input */}
          <div>
            <label className="block text-xs font-semibold text-foreground">
              Topic / Subject
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {SUBJECT_PRESETS.map((preset) => {
                const shortLabel = preset.replace('Luach Calendar Studio — ', '');
                const isSelected = subject === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSubject(preset)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/10 font-semibold text-primary'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject…"
              aria-label="Email subject"
              className="mt-2 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="size-3.5 text-primary" />
                <span>Your Message</span>
              </span>
              <span className="text-[11px] font-normal text-muted-foreground">
                Pre-fills your email draft
              </span>
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question, feedback, or custom calendar request here…"
              className="mt-1.5 w-full resize-y rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {/* CAPTCHA Human Verification */}
          <FormCaptcha
            resetSignal={captchaResetSignal}
            onVerifiedChange={(ok) => {
              setCaptchaVerified(ok);
              if (ok) setFormWarning(null);
            }}
          />

          {formWarning && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              <AlertCircle className="size-4 shrink-0" />
              <span>{formWarning}</span>
            </p>
          )}

          {/* Primary Action Buttons: Open Mail App (mailto:) or Open Gmail Web */}
          <div className="mt-1 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
            <a
              href={gmailComposeHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleGmailClick}
              aria-disabled={!captchaVerified}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                captchaVerified
                  ? 'cursor-pointer bg-background text-foreground hover:bg-accent'
                  : 'cursor-not-allowed bg-muted/40 text-muted-foreground opacity-65'
              }`}
            >
              <ExternalLink className="size-3.5 text-primary" />
              <span>Open in Gmail Web</span>
            </a>

            <button
              type="submit"
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-xs transition-opacity whitespace-nowrap ${
                captchaVerified
                  ? 'cursor-pointer bg-primary text-primary-foreground hover:opacity-95'
                  : 'cursor-not-allowed bg-primary/50 text-primary-foreground/85'
              }`}
            >
              <Send className="size-3.5" />
              <span>Send Email</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
