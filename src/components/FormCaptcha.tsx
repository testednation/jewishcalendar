import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Eye,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCodeChallenge(length = 6): string {
  const arr = new Uint32Array(length);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) {
      arr[i] = Math.floor(Math.random() * 0xffffffff);
    }
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CAPTCHA_CHARS[arr[i] % CAPTCHA_CHARS.length];
  }
  return out;
}

function generateMathChallenge(): { prompt: string; answer: string } {
  const useSubtraction = Math.random() < 0.35;
  if (useSubtraction) {
    const a = 12 + Math.floor(Math.random() * 18); // 12..29
    const b = 2 + Math.floor(Math.random() * 9); // 2..10
    return { prompt: `${a} − ${b} = ?`, answer: String(a - b) };
  }
  const a = 4 + Math.floor(Math.random() * 15); // 4..18
  const b = 3 + Math.floor(Math.random() * 12); // 3..14
  return { prompt: `${a} + ${b} = ?`, answer: String(a + b) };
}

export interface FormCaptchaProps {
  onVerifiedChange: (verified: boolean) => void;
  resetSignal?: number;
}

export function FormCaptcha({ onVerifiedChange, resetSignal = 0 }: FormCaptchaProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'visual' | 'math'>('visual');
  const [codeChallenge, setCodeChallenge] = useState<string>(() => generateCodeChallenge());
  const [mathChallenge, setMathChallenge] = useState<{ prompt: string; answer: string }>(() =>
    generateMathChallenge()
  );
  const [userInput, setUserInput] = useState<string>('');
  const [honeypot, setHoneypot] = useState<string>('');
  const [verified, setVerified] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);

  const regenerateChallenge = useCallback(
    (nextMode?: 'visual' | 'math') => {
      const targetMode = nextMode ?? mode;
      if (targetMode === 'visual') {
        setCodeChallenge(generateCodeChallenge());
      } else {
        setMathChallenge(generateMathChallenge());
      }
      setUserInput('');
      setVerified(false);
      setErrorMsg(null);
      onVerifiedChange(false);
    },
    [mode, onVerifiedChange]
  );

  // Reset when parent increments resetSignal
  useEffect(() => {
    if (resetSignal > 0) {
      regenerateChallenge();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  // Draw crisp distorted visual CAPTCHA on HTML5 Canvas
  useEffect(() => {
    if (mode !== 'visual') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 200;
    const height = 56;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');

    // Subtle paper/slate background
    ctx.fillStyle = isDark ? '#18181b' : '#f4f4f6';
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal crosshatch lines
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(30,41,59,0.10)';
    ctx.lineWidth = 1;
    for (let i = -height; i < width + height; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + height * 0.65, height);
      ctx.stroke();
    }

    // 3 organic curved interference lines
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = isDark
        ? `rgba(${110 + i * 35}, ${140 + i * 20}, 220, 0.32)`
        : `rgba(${40 + i * 35}, ${65 + i * 25}, 150, 0.24)`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(8, 10 + Math.random() * (height - 20));
      ctx.bezierCurveTo(
        width * 0.33,
        Math.random() * height,
        width * 0.66,
        Math.random() * height,
        width - 8,
        10 + Math.random() * (height - 20)
      );
      ctx.stroke();
    }

    // Render each character with randomized angle, offset, and color
    const charPalette = isDark
      ? ['#f8fafc', '#93c5fd', '#fcd34d', '#cbd5e1', '#a5b4fc']
      : ['#0f172a', '#1d4ed8', '#92400e', '#1e3a5f', '#3730a3'];

    const stepX = (width - 28) / codeChallenge.length;
    for (let i = 0; i < codeChallenge.length; i++) {
      const ch = codeChallenge[i];
      const x = 18 + i * stepX + (Math.random() * 4 - 2);
      const y = height / 2 + 7 + (Math.random() * 8 - 4);
      const angle = (Math.random() - 0.5) * 0.42;
      const fontSize = 23 + Math.floor(Math.random() * 4);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.fillStyle = charPalette[i % charPalette.length];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }

    // Light speckle dots
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = isDark ? 'rgba(226,232,240,0.22)' : 'rgba(15,23,42,0.18)';
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 0.9 + Math.random() * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [codeChallenge, mode]);

  const handleVerify = () => {
    // Honeypot check: bots auto-filling hidden input fail silently
    if (honeypot.trim().length > 0) {
      setVerified(false);
      onVerifiedChange(false);
      setErrorMsg('Verification failed. Please refresh the challenge and try again.');
      return;
    }

    const expected =
      mode === 'visual' ? codeChallenge.toUpperCase() : mathChallenge.answer.trim();
    const cleaned = userInput.replace(/\s+/g, '').toUpperCase();

    if (!cleaned) {
      setErrorMsg(
        mode === 'visual'
          ? 'Please enter the 6 characters shown in the box.'
          : 'Please enter the numeric answer.'
      );
      return;
    }

    if (cleaned === expected) {
      setVerified(true);
      setErrorMsg(null);
      setFailedAttempts(0);
      onVerifiedChange(true);
    } else {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      setVerified(false);
      onVerifiedChange(false);
      if (nextFails >= 3) {
        setFailedAttempts(0);
        if (mode === 'visual') {
          setCodeChallenge(generateCodeChallenge());
        } else {
          setMathChallenge(generateMathChallenge());
        }
        setUserInput('');
        setErrorMsg('Too many mismatches — a fresh challenge has been generated.');
      } else {
        setErrorMsg('Code did not match. Please try again.');
      }
    }
  };

  const handleToggleMode = () => {
    const next = mode === 'visual' ? 'math' : 'visual';
    setMode(next);
    regenerateChallenge(next);
  };

  return (
    <div className="rounded-xl border border-border bg-muted/25 p-3.5">
      {/* Hidden anti-bot honeypot field */}
      <input
        type="text"
        name="website_url_confirm"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <ShieldCheck className="size-4 text-primary" />
          <span>Human Verification (CAPTCHA)</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleToggleMode}
            className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground whitespace-nowrap shrink-0"
          >
            {mode === 'visual' ? (
              <>
                <Calculator className="size-3" />
                <span>Math Mode</span>
              </>
            ) : (
              <>
                <Eye className="size-3" />
                <span>Image Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => regenerateChallenge()}
            aria-label="Generate a new CAPTCHA challenge"
            title="New challenge"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RefreshCw className="size-3.5" />
          </button>
        </div>
      </div>

      {verified ? (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>Verification passed — ready to submit</span>
          </span>
          <button
            type="button"
            onClick={() => regenerateChallenge()}
            className="cursor-pointer text-[11px] underline underline-offset-2 opacity-80 hover:opacity-100"
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Challenge display */}
          {mode === 'visual' ? (
            <div className="shrink-0 overflow-hidden rounded-lg border border-border bg-card">
              <canvas
                ref={canvasRef}
                width={200}
                height={56}
                aria-label="Visual CAPTCHA security code"
                className="block h-[56px] w-[200px] select-none"
              />
            </div>
          ) : (
            <div className="flex h-[56px] min-w-[160px] shrink-0 items-center justify-center rounded-lg border border-border bg-card px-4 font-mono text-lg font-bold tracking-wider tabular-nums text-foreground select-none">
              {mathChallenge.prompt}
            </div>
          )}

          {/* Input + Verify button */}
          <div className="flex flex-1 items-center gap-1.5">
            <input
              type="text"
              value={userInput}
              onChange={(e) => {
                setUserInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleVerify();
                }
              }}
              placeholder={mode === 'visual' ? 'Type the 6 characters…' : 'Enter answer…'}
              aria-label={mode === 'visual' ? 'Enter CAPTCHA code' : 'Enter math answer'}
              autoComplete="off"
              spellCheck={false}
              className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 font-mono text-xs tracking-wider uppercase tabular-nums text-foreground placeholder:font-sans placeholder:tracking-normal placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={handleVerify}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-95 whitespace-nowrap"
            >
              Verify
            </button>
          </div>
        </div>
      )}

      {errorMsg && !verified && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-red-600 dark:text-red-400">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  );
}
