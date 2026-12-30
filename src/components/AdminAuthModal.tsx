import { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { Language } from '../types/store';

interface AdminAuthModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  onVerifyPin: (pin: string) => boolean;
}

export function AdminAuthModal({
  lang,
  isOpen,
  onClose,
  onVerifyPin,
}: AdminAuthModalProps) {
  const isEn = lang === 'en';
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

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
        className="w-full max-w-[400px] bg-[#F8F8F6] rounded-sm shadow-2xl p-6 sm:p-7 relative"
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
          {isEn ? 'Enter admin password' : 'أدخل كلمة سر الإدارة'}
        </h2>
        <p className="text-xs text-[#5F5F59] leading-relaxed mb-5">
          {isEn
            ? 'Manage departments, items, company data, A4 quotation template, and client RFQ pricing. (Default password: 12345)'
            : 'التحكم الكامل في الأقسام والبنود وبيانات الشركة وقالب عرض السعر وتسعير طلبات العملاء. (الافتراضية: 12345)'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-pin-input" className="block text-xs font-semibold text-[#141413] mb-1.5">
              {isEn ? 'Password' : 'كلمة السر'}
            </label>
            <input
              id="admin-pin-input"
              type="password"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="•••••"
              className="w-full h-10 px-3 bg-white border border-[#E2E2DC] rounded-sm text-sm focus:border-[#2F4838]"
            />
          </div>

          {error && <p className="text-xs text-[#991B1B]">{error}</p>}

          <button
            type="submit"
            className="w-full h-11 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
          >
            {isEn ? 'Unlock Admin Panel' : 'دخول إلى لوحة الإدارة'}
          </button>
        </form>
      </div>
    </div>
  );
}
