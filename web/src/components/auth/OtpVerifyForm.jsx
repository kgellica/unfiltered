import { useEffect, useRef, useState } from 'react';
import { MailCheck } from 'lucide-react';
import logoImg from '../../assets/logo.png';

const LENGTH = 6;
const RESEND_SECONDS = 60;

export default function OtpVerifyForm({
  email, onVerify, onResend, onBack, loading, error, info,
}) {
  const [digits, setDigits] = useState(Array(LENGTH).fill(''));
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);
  const inputs = useRef([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const code = digits.join('');

  const setAt = (i, value) => {
    setDigits((prev) => {
      const next = [...prev];
      next[i] = value;
      return next;
    });
  };

  const handleChange = (i, e) => {
    const value = e.target.value.replace(/\D/g, '').slice(-1);
    setAt(i, value);
    if (value && i < LENGTH - 1) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === 'ArrowLeft' && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < LENGTH - 1) inputs.current[i + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!pasted) return;
    const next = Array(LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => { next[idx] = ch; });
    setDigits(next);
    inputs.current[Math.min(pasted.length, LENGTH - 1)]?.focus();
  };

  const submit = (e) => {
    e.preventDefault();
    if (code.length === LENGTH) onVerify(code);
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setDigits(Array(LENGTH).fill(''));
    inputs.current[0]?.focus();
    const ok = await onResend();
    if (ok) setCooldown(RESEND_SECONDS);
  };

  return (
    <>
      <div className="text-center flex flex-col items-center gap-1.5">
        <img src={logoImg} alt="unfiltered logo" className="w-24 h-24 rounded-3xl object-contain animate-cute-float" />
        <h1 className="text-3xl font-extrabold tracking-tight mt-0.5" style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
          check your email
        </h1>
        <p className="text-[13.5px] font-medium" style={{ color: 'var(--ink-soft)' }}>
          we sent a 6-digit code to <span className="font-bold" style={{ color: 'var(--ink)' }}>{email}</span>
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[13px] font-semibold rounded-2xl">
          {error}
        </div>
      )}
      {info && !error && (
        <div className="p-3 text-[13px] font-semibold rounded-2xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
          {info}
        </div>
      )}

      <form onSubmit={submit} className="space-y-5">
        <div className="flex items-center justify-center gap-2" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              aria-label={`digit ${i + 1}`}
              className="w-11 h-14 text-center text-xl font-bold rounded-2xl border outline-none transition focus:border-[var(--accent)]"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border-soft)', color: 'var(--ink)' }}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || code.length !== LENGTH}
          className="w-full py-3 rounded-2xl text-[14px] font-bold shadow-md transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          style={{ background: 'var(--accent)', color: 'var(--accent-ink)', boxShadow: '0 6px 20px -2px var(--accent-soft)' }}
        >
          <MailCheck size={16} />
          {loading ? 'verifying...' : 'verify email'}
        </button>
      </form>

      <div className="text-center space-y-2 pt-2 border-t border-[var(--border-soft)]">
        <button
          type="button"
          onClick={resend}
          disabled={cooldown > 0 || loading}
          className="text-[13px] font-bold transition disabled:opacity-60"
          style={{ color: cooldown > 0 ? 'var(--ink-soft)' : 'var(--accent)' }}
        >
          {cooldown > 0 ? `resend code in ${cooldown}s` : "didn't get it? resend code"}
        </button>
        <div>
          <button type="button" onClick={onBack} className="text-[13px] font-bold text-[var(--ink-soft)] hover:text-[var(--accent)] transition">
            back to register
          </button>
        </div>
      </div>
    </>
  );
}