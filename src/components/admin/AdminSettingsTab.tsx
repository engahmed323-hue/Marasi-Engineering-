import { useState } from 'react';
import { Cloud, Download, ImagePlus, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { readImageFileAsDataUrl } from '../../utils/imageUpload';
import {
  getEffectiveMobileNumbers,
  getEffectiveWhatsAppNumbers,
} from '../../utils/rfqLogic';
import { CompanySettings, Language } from '../../types/store';

interface AdminSettingsTabProps {
  lang: Language;
  settings: CompanySettings;
  isCloudAdmin: boolean;
  isPublishingSettings: boolean;
  onPublishSettings: () => Promise<void>;
  onUpdateSettings: (patch: Partial<CompanySettings>) => void;
  onChangePassword: (newPin: string) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
  onNotify: (msg: string) => void;
}

export function AdminSettingsTab({
  lang,
  settings,
  isCloudAdmin,
  isPublishingSettings,
  onPublishSettings,
  onUpdateSettings,
  onChangePassword,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
  onNotify,
}: AdminSettingsTabProps) {
  const isEn = lang === 'en';
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const mobileList = Array.isArray(settings.mobileNumbers)
    ? settings.mobileNumbers
    : getEffectiveMobileNumbers(settings);
  const whatsappList = Array.isArray(settings.whatsappNumbers)
    ? settings.whatsappNumbers
    : getEffectiveWhatsAppNumbers(settings);

  const updateMobileList = (next: string[]) => {
    const firstNonEmpty = next.map((v) => v.trim()).find(Boolean) || '';
    onUpdateSettings({
      mobileNumbers: next,
      phone: firstNonEmpty || settings.landline || '',
    });
  };

  const updateWhatsAppList = (next: string[]) => {
    const firstNonEmpty = next.map((v) => v.trim()).find(Boolean) || '';
    onUpdateSettings({
      whatsappNumbers: next,
      whatsappNumber: firstNonEmpty,
    });
  };

  const handleUploadAsset = async (field: 'logoImage' | 'watermarkImage', file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, field === 'logoImage' ? 600 : 1280);
      onUpdateSettings({ [field]: dataUrl });
      onNotify(
        isEn
          ? field === 'logoImage'
            ? 'Company logo updated.'
            : 'Watermark background updated.'
          : field === 'logoImage'
            ? 'تم تحديث شعار الشركة بنجاح.'
            : 'تم تحديث الصورة المائية للخلفية بنجاح.'
      );
    } catch {
      onNotify(isEn ? 'Failed to upload image.' : 'تعذر قراءة ملف الصورة.');
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      setPinMsg(
        isEn
          ? 'Password must be at least 4 characters (6+ recommended).'
          : 'يجب أن تتكون كلمة السر من 4 أرقام أو أحرف على الأقل (ويُفضَّل 6 أو أكثر).'
      );
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinMsg(isEn ? 'Passwords do not match.' : 'كلمتا السر غير متطابقتين.');
      return;
    }
    setPinMsg('');
    setIsSavingPin(true);
    try {
      await onChangePassword(newPin.trim());
      setNewPin('');
      setConfirmPin('');
    } finally {
      setIsSavingPin(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Company Identity */}
      <div className="bg-white border border-[#E2E2DC] rounded-sm p-5 space-y-3.5">
        <h3 className="text-sm font-bold text-[#141413] pb-2 border-b border-[#E2E2DC]">
          {isEn ? 'Company Identity & Contact Details' : 'بيانات الشركة والهوية الرسمية'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Company Name (Arabic)' : 'اسم الشركة (عربي)'}
            </label>
            <input
              type="text"
              value={settings.companyNameAr}
              onChange={(e) => onUpdateSettings({ companyNameAr: e.target.value })}
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Company Name (English)' : 'اسم الشركة (إنجليزي)'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={settings.companyNameEn}
              onChange={(e) => onUpdateSettings({ companyNameEn: e.target.value })}
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Address (Arabic)' : 'العنوان (عربي)'}
            </label>
            <input
              type="text"
              value={settings.addressAr}
              onChange={(e) => onUpdateSettings({ addressAr: e.target.value })}
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Address (English)' : 'العنوان (إنجليزي)'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={settings.addressEn}
              onChange={(e) => onUpdateSettings({ addressEn: e.target.value })}
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Tax Registration Number' : 'رقم السجل الضريبي'}
            </label>
            <input
              type="text"
              value={settings.taxRegNumber}
              onChange={(e) => onUpdateSettings({ taxRegNumber: e.target.value })}
              placeholder="قيد التحديث"
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Currency Label (Arabic / English)' : 'العملة (عربي / إنجليزي)'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.currencyAr}
                onChange={(e) => onUpdateSettings({ currencyAr: e.target.value })}
                placeholder="ج.م"
                className="w-1/2 h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
              />
              <input
                type="text"
                dir="ltr"
                value={settings.currencyEn}
                onChange={(e) => onUpdateSettings({ currencyEn: e.target.value })}
                placeholder="EGP"
                className="w-1/2 h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Official Email' : 'البريد الإلكتروني الرسمي'}
            </label>
            <input
              type="email"
              dir="ltr"
              value={settings.email}
              onChange={(e) => onUpdateSettings({ email: e.target.value })}
              placeholder="info@marasi-eng.com"
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-[#5F5F59] mb-1">
              {isEn ? 'Landline Phone' : 'رقم التليفون الأرضي'}
            </label>
            <input
              type="tel"
              dir="ltr"
              value={settings.landline ?? ''}
              onChange={(e) => {
                const nextLandline = e.target.value;
                const firstMobile = mobileList.map((v) => v.trim()).find(Boolean) || '';
                onUpdateSettings({
                  landline: nextLandline,
                  phone: firstMobile || nextLandline,
                });
              }}
              placeholder="02XXXXXXXX"
              className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm tabular-nums"
            />
          </div>
        </div>

        {/* Dynamic Mobile Numbers */}
        <div className="pt-3 border-t border-[#E2E2DC] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="font-semibold text-[#141413]">
              {isEn ? 'Mobile Numbers' : 'أرقام المحمول'}
            </label>
            <button
              type="button"
              onClick={() => updateMobileList([...mobileList, ''])}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm text-[#141413] font-medium hover:border-[#141413] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#2F4838]" />
              <span>{isEn ? 'Add Mobile' : 'إضافة رقم محمول'}</span>
            </button>
          </div>
          {mobileList.length === 0 ? (
            <p className="text-[#5F5F59] text-[11px]">
              {isEn
                ? 'No mobile numbers added yet. Click "Add Mobile" to add one or more numbers.'
                : 'لم تتم إضافة أرقام محمول بعد. اضغط «إضافة رقم محمول» لإضافة رقم أو أكثر.'}
            </p>
          ) : (
            <div className="space-y-2">
              {mobileList.map((num, idx) => (
                <div key={`mob-${idx}`} className="flex items-center gap-2">
                  <input
                    type="tel"
                    dir="ltr"
                    value={num}
                    onChange={(e) => {
                      const next = [...mobileList];
                      next[idx] = e.target.value;
                      updateMobileList(next);
                    }}
                    placeholder="01XXXXXXXXX"
                    aria-label={isEn ? `Mobile number ${idx + 1}` : `رقم المحمول ${idx + 1}`}
                    className="flex-1 h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => updateMobileList(mobileList.filter((_, i) => i !== idx))}
                    aria-label={isEn ? `Remove mobile number ${idx + 1}` : `حذف رقم المحمول ${idx + 1}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-sm border border-[#E2E2DC] bg-white text-[#991B1B] hover:bg-[#FEF2F2] hover:border-[#FECACA] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic WhatsApp Numbers */}
        <div className="pt-3 border-t border-[#E2E2DC] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="font-semibold text-[#141413]">
              {isEn ? 'WhatsApp Numbers' : 'أرقام الواتساب'}
            </label>
            <button
              type="button"
              onClick={() => updateWhatsAppList([...whatsappList, ''])}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm text-[#141413] font-medium hover:border-[#141413] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#2F4838]" />
              <span>{isEn ? 'Add WhatsApp' : 'إضافة رقم واتساب'}</span>
            </button>
          </div>
          {whatsappList.length === 0 ? (
            <p className="text-[#5F5F59] text-[11px]">
              {isEn
                ? 'No WhatsApp numbers added yet. Click "Add WhatsApp" to add one or more numbers.'
                : 'لم تتم إضافة أرقام واتساب بعد. اضغط «إضافة رقم واتساب» لإضافة رقم أو أكثر.'}
            </p>
          ) : (
            <div className="space-y-2">
              {whatsappList.map((num, idx) => (
                <div key={`wa-${idx}`} className="flex items-center gap-2">
                  <input
                    type="tel"
                    dir="ltr"
                    value={num}
                    onChange={(e) => {
                      const next = [...whatsappList];
                      next[idx] = e.target.value;
                      updateWhatsAppList(next);
                    }}
                    placeholder="2010XXXXXXXX"
                    aria-label={isEn ? `WhatsApp number ${idx + 1}` : `رقم الواتساب ${idx + 1}`}
                    className="flex-1 h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => updateWhatsAppList(whatsappList.filter((_, i) => i !== idx))}
                    aria-label={isEn ? `Remove WhatsApp number ${idx + 1}` : `حذف رقم الواتساب ${idx + 1}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-sm border border-[#E2E2DC] bg-white text-[#991B1B] hover:bg-[#FEF2F2] hover:border-[#FECACA] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visual Identity Uploads */}
        <div className="pt-3 border-t border-[#E2E2DC] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <img
              src={settings.logoImage}
              alt="Logo"
              className="w-12 h-12 object-contain border border-[#E2E2DC] rounded-sm bg-[#F8F8F6] p-0.5 shrink-0"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm font-medium text-[#141413] hover:border-[#141413] cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#2F4838]" />
              <span>{isEn ? 'Upload Logo (icon.png)' : 'رفع شعار الشركة (icon.png)'}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleUploadAsset('logoImage', e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="flex items-center gap-3">
            <img
              src={settings.watermarkImage}
              alt="Watermark"
              className="w-16 h-12 object-cover border border-[#E2E2DC] rounded-sm bg-[#F8F8F6] shrink-0"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm font-medium text-[#141413] hover:border-[#141413] cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#2F4838]" />
              <span>{isEn ? 'Upload Watermark' : 'تغيير الصورة المائية'}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleUploadAsset('watermarkImage', e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        {/* Publish Company Details to Cloud */}
        <div className="pt-3 border-t border-[#E2E2DC] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[#5F5F59] leading-relaxed max-w-[44ch]">
            {isCloudAdmin
              ? isEn
                ? 'Publish email, phones, WhatsApp, logo, watermark, and A4 terms so all customer apps update automatically.'
                : 'انشر الإيميل وأرقام التواصل والشعار والخلفية والشروط لتتحدّث فوراً على تطبيقات كل العملاء.'
              : isEn
                ? 'Connect Google above to publish contact and logo updates to all installed apps.'
                : 'اربط حساب جوجل بالأعلى لنشر تحديثات بيانات التواصل والشعار لجميع العملاء.'}
          </p>
          <button
            type="button"
            disabled={!isCloudAdmin || isPublishingSettings}
            onClick={() => void onPublishSettings()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F4838] text-white font-medium rounded-sm hover:bg-[#24382B] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>
              {isPublishingSettings
                ? isEn
                  ? 'Publishing...'
                  : 'جارٍ النشر...'
                : isEn
                  ? 'Publish Contact Info'
                  : 'نشر بيانات الشركة للجميع'}
            </span>
          </button>
        </div>
      </div>

      {/* Editable A4 Preamble & Terms */}
      <div className="bg-white border border-[#E2E2DC] rounded-sm p-5 space-y-3.5">
        <h3 className="text-sm font-bold text-[#141413] pb-2 border-b border-[#E2E2DC]">
          {isEn ? 'A4 Quotation Template Text' : 'الدباجة والشروط الثابتة لعرض السعر (A4)'}
        </h3>

        <div>
          <label className="block text-[#5F5F59] mb-1">
            {isEn ? 'Preamble before table (Arabic)' : 'الدباجة الثابتة قبل الجدول (عربي)'}
          </label>
          <textarea
            rows={3}
            value={settings.preambleAr}
            onChange={(e) => onUpdateSettings({ preambleAr: e.target.value })}
            className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-[#5F5F59] mb-1">
            {isEn ? 'Terms & Conditions below table (Arabic)' : 'الشروط والملاحظات أسفل الجدول (عربي)'}
          </label>
          <textarea
            rows={4}
            value={settings.termsAr}
            onChange={(e) => onUpdateSettings({ termsAr: e.target.value })}
            className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-[#5F5F59] mb-1">
            {isEn ? 'Preamble before table (English)' : 'الدباجة الثابتة قبل الجدول (إنجليزي)'}
          </label>
          <textarea
            rows={2}
            dir="ltr"
            value={settings.preambleEn}
            onChange={(e) => onUpdateSettings({ preambleEn: e.target.value })}
            className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-[#5F5F59] mb-1">
            {isEn ? 'Terms & Conditions below table (English)' : 'الشروط والملاحظات أسفل الجدول (إنجليزي)'}
          </label>
          <textarea
            rows={3}
            dir="ltr"
            value={settings.termsEn}
            onChange={(e) => onUpdateSettings({ termsEn: e.target.value })}
            className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm leading-relaxed"
          />
        </div>
      </div>

      {/* Password Change */}
      <form
        onSubmit={(e) => void handleSavePin(e)}
        className="bg-white border border-[#E2E2DC] rounded-sm p-5 space-y-3"
      >
        <h3 className="text-sm font-bold text-[#141413] pb-2 border-b border-[#E2E2DC]">
          {isEn ? 'Change Admin Password' : 'تغيير كلمة سر لوحة الإدارة'}
        </h3>
        <p className="text-[11px] text-[#5F5F59] leading-relaxed">
          {isCloudAdmin
            ? isEn
              ? 'Stored securely as an encrypted hash and automatically synced to all mobile apps and browsers.'
              : 'تُحفظ مشفرةً وتتحدث تلقائياً على تطبيقات الموبايل وجميع المتصفحات فور الحفظ (يُفضَّل 6 خانات أو أكثر).'
            : isEn
              ? 'Connect Google above so password changes automatically sync to all mobile apps.'
              : 'اربط حساب جوجل بالأعلى حتى تتحدث كلمة السر تلقائياً على تطبيقات الموبايل لدى العملاء.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="password"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            placeholder={isEn ? 'New password' : 'كلمة السر الجديدة'}
            className="h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
          />
          <input
            type="password"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            placeholder={isEn ? 'Confirm new password' : 'تأكيد كلمة السر'}
            className="h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
          />
        </div>
        {pinMsg && <p className="text-[#991B1B]">{pinMsg}</p>}
        <button
          type="submit"
          disabled={isSavingPin}
          className="px-4 py-2 bg-[#141413] text-white font-medium rounded-sm hover:bg-[#2F4838] disabled:opacity-60 cursor-pointer"
        >
          {isSavingPin
            ? isEn
              ? 'Saving & Syncing...'
              : 'جارٍ التشفير والمزامنة...'
            : isEn
              ? 'Update & Sync Password'
              : 'تحديث ومزامنة كلمة السر'}
        </button>
      </form>

      {/* Backup JSON Export / Import / Restore Defaults */}
      <div className="bg-white border border-[#E2E2DC] rounded-sm p-5 space-y-3">
        <h3 className="text-sm font-bold text-[#141413] pb-2 border-b border-[#E2E2DC]">
          {isEn ? 'Backup & Restore Defaults' : 'النسخ الاحتياطي واستعادة الإعدادات الافتراضية'}
        </h3>
        <p className="text-[#5F5F59] leading-relaxed">
          {isEn
            ? 'Customer RFQs sync live when connected with Google, and company info, logo, departments, items, and images can be published to all customer apps using the Publish buttons above. You can also export a JSON backup anytime.'
            : 'تُزامَن طلبات عروض الأسعار مباشرة عند ربط حساب جوجل، ويمكن نشر بيانات الشركة والشعار والأقسام والبنود والصور لجميع العملاء من أزرار النشر بالأعلى. يمكنك أيضاً تصدير نسخة احتياطية JSON في أي وقت.'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F4838] text-white font-medium rounded-sm hover:bg-[#24382B] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isEn ? 'Export JSON Backup' : 'تصدير نسخة احتياطية JSON'}</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E2E2DC] text-[#141413] font-medium rounded-sm hover:border-[#141413] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{isEn ? 'Import JSON Backup' : 'استيراد نسخة احتياطية JSON'}</span>
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportBackup(f);
                e.target.value = '';
              }}
            />
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#FECACA] text-[#991B1B] font-medium rounded-sm hover:bg-[#FEF2F2] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Restore Defaults' : 'استعادة الافتراضي'}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 bg-[#991B1B] text-white font-medium rounded-sm cursor-pointer"
              >
                {isEn ? 'Confirm Reset' : 'تأكيد الاستعادة'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 bg-[#EFEFEC] text-[#141413] font-medium rounded-sm cursor-pointer"
              >
                {isEn ? 'Cancel' : 'إلغاء'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
