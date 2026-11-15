import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, MessageSquare, Send, X } from 'lucide-react';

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
  const [subject, setSubject] = useState<string>(SUBJECT_PRESETS[0]);
  const [message, setMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const contextFooter = [
    orgName ? `Calendar: ${orgName}` : '',
    locationName ? `Location: ${locationName}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const fullBody = message.trim()
    ? `${message.trim()}\n\n---\n${contextFooter}`
    : contextFooter
    ? `\n\n---\n${contextFooter}`
    : '';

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-5 text-foreground shadow-2xl sm:p-6"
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

        {/* Direct Email Address Pill & 1-Click Copy */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/[0.05] px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="size-4 shrink-0 text-primary" />
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="truncate font-mono text-xs font-bold text-primary hover:underline sm:text-sm"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-accent"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5 text-primary" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Subject Selector & Custom Subject Input */}
        <div className="mt-4 flex flex-col gap-3">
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
                        ? 'border-primary bg-primary/10 text-primary font-semibold'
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
                <span>Your Message (Optional)</span>
              </span>
              <span className="text-[11px] font-normal text-muted-foreground">
                Pre-fills your email draft
              </span>
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question, feedback, or custom calendar request here…"
              className="mt-1.5 w-full resize-y rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Primary Action Buttons: Open Mail App (mailto:) or Open Gmail Web */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end border-t border-border pt-4">
          <a
            href={gmailComposeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onNotify?.(`Opening Gmail compose to ${CONTACT_EMAIL}`);
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
          >
            <ExternalLink className="size-3.5 text-primary" />
            <span>Open in Gmail Web</span>
          </a>

          <a
            href={mailtoHref}
            onClick={() => {
              onNotify?.(`Opening email client to ${CONTACT_EMAIL}`);
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-95"
          >
            <Send className="size-3.5" />
            <span>Send Email ({CONTACT_EMAIL})</span>
          </a>
        </div>
      </div>
    </div>
  );
}
