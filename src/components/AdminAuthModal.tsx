import { useEffect, useState } from 'react';
import { Cloud, Lock, X } from 'lucide-react';
import { Language } from '../types/store';

interface AdminAuthModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  onVerifyPin: (pin: string) => boolean;
  onGoogleSignIn: () => Promise<{ ok: boolean; error?: string }>;
}

export function AdminAuthModal({
  lang,
  isOpen,
  onClose,
  onVerifyPin,
  onGoogleSignIn,
}: AdminAuthModalProps) {
  const isEn = lang === 'en';
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setIsGoogleLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      const result = await onGoogleSignIn();
      if (result.ok) {
        onClose();
      } else if (result.error) {
        setError(result.error);
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onVerifyPin(pin)) {
      setError(
        isEn
          ? 'Incorrect password. Please try again.'
          : 'كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.'
      );
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-[#F8F8F6] rounded-sm shadow-2xl p-6 sm:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close admin login' : 'إغلاق نافذة دخول الإدارة'}
          className={`absolute top-4 w-9 h-9 flex items-center justify-center text-[#5F5F59] hover:text-[#141413] cursor-pointer ${
            isEn ? 'right-4' : 'left-4'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-[#2F4838] mb-3">
          <Lock className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span className="text-xs font-semibold">
            {isEn ? 'Administration Panel' : 'دخول الإدارة'}
          </span>
        </div>

        <h2
          id="admin-auth-title"
          className="font-display text-2xl font-bold text-[#141413] mb-2"
        >
          {isEn ? 'Sign in to Admin Panel' : 'تسجيل دخول الإدارة'}
        </h2>
        <p className="text-xs text-[#5F5F59] leading-relaxed mb-5">
          {isEn
            ? 'Sign in with the owner Google account to receive all customer RFQ requests live from web and Android, or unlock locally with the admin PIN.'
            : 'سجّل الدخول بحساب جوجل الخاص بمالك الشركة لاستقبال جميع طلبات عروض الأسعار من العملاء مباشرة داخل التطبيق، أو ادخل محلياً بكلمة السر.'}
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isGoogleLoading}
          className="w-full h-11 bg-[#2F4838] text-white text-sm font-medium rounded-sm hover:bg-[#24382B] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Cloud className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>
            {isGoogleLoading
              ? isEn
                ? 'Connecting...'
                : 'جارٍ التحقق من الحساب...'
              : isEn
                ? 'Sign in with Google (Live Sync)'
                : 'دخول بحساب جوجل (استقبال الطلبات)'}
          </span>
        </button>

        <div className="my-5 flex items-center gap-3 text-[11px] text-[#8E8D87]">
          <span className="flex-1 h-px bg-[#E2E2DC]" />
          <span>{isEn ? 'Or local unlock' : 'أو الدخول المحلي'}</span>
          <span className="flex-1 h-px bg-[#E2E2DC]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-[#141413] mb-1.5">
              {isEn ? 'Local PIN (default: 12345)' : 'كلمة السر المحلية (الافتراضية: 12345)'}
            </label>
            <input
              id="admin-pin-input"
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="•••••"
              className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#991B1B] leading-relaxed">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-11 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
          >
            {isEn ? 'Unlock Local Admin' : 'دخول محلي للوحة الإدارة'}
          </button>
        </form>
      </div>
    </div>
  );
}
