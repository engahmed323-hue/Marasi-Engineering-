import { useState } from 'react';
import { ArrowDown, ArrowUp, Cloud, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { readImageFileAsDataUrl } from '../../utils/imageUpload';
import { reorderList } from '../../utils/rfqLogic';
import { CatalogItem, Language, MainCategory } from '../../types/store';
import { SafeImage } from '../SafeImage';

interface AdminCatalogTabProps {
  lang: Language;
  mainCategories: MainCategory[];
  items: CatalogItem[];
  isCloudAdmin: boolean;
  isPublishingCatalog: boolean;
  onPublishCatalog: () => Promise<void>;
  onSaveCategories: (categories: MainCategory[]) => void;
  onSaveItems: (items: CatalogItem[]) => void;
  onNotify: (msg: string) => void;
}

export function AdminCatalogTab({
  lang,
  mainCategories,
  items,
  isCloudAdmin,
  isPublishingCatalog,
  onPublishCatalog,
  onSaveCategories,
  onSaveItems,
  onNotify,
}: AdminCatalogTabProps) {
  const isEn = lang === 'en';
  const [section, setSection] = useState<'categories' | 'items'>('categories');
  const [filterCatId, setFilterCatId] = useState<string>('all');

  const sortedCategories = [...mainCategories].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleMoveCategory = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    const reordered = reorderList(sortedCategories, index, target).map((c, i) => ({
      ...c,
      sortOrder: i + 1,
    }));
    onSaveCategories(reordered);
  };

  const handleAddCategory = () => {
    const next: MainCategory = {
      id: `cat-${Date.now()}`,
      nameAr: 'قسم رئيسي جديد',
      nameEn: 'New Department',
      descriptionAr: 'وصف مختصر للقسم الرئيسي الجديد',
      descriptionEn: 'Short description for the new department',
      image: sortedCategories[0]?.image ?? '',
      sortOrder: sortedCategories.length + 1,
    };
    onSaveCategories([...sortedCategories, next]);
    onNotify(isEn ? 'New main department added.' : 'تمت إضافة قسم رئيسي جديد.');
  };

  const handleUpdateCategory = (id: string, patch: Partial<MainCategory>) => {
    onSaveCategories(sortedCategories.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleDeleteCategory = (id: string) => {
    if (sortedCategories.length <= 1) {
      onNotify(
        isEn
          ? 'At least one main department must remain.'
          : 'يجب إبقاء قسم رئيسي واحد على الأقل.'
      );
      return;
    }
    const remaining = sortedCategories.filter((c) => c.id !== id);
    onSaveCategories(remaining.map((c, i) => ({ ...c, sortOrder: i + 1 })));
    onSaveItems(items.filter((it) => it.mainCategoryId !== id));
  };

  const handleCategoryImageUpload = async (id: string, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      handleUpdateCategory(id, { image: dataUrl });
      onNotify(isEn ? 'Department image updated.' : 'تم تحديث صورة القسم بنجاح.');
    } catch {
      onNotify(isEn ? 'Failed to upload image.' : 'تعذر قراءة ملف الصورة.');
    }
  };

  const handleAddItem = () => {
    const defaultCat =
      filterCatId !== 'all' ? filterCatId : sortedCategories[0]?.id ?? 'engineering-services';
    const next: CatalogItem = {
      id: `item-${Date.now()}`,
      mainCategoryId: defaultCat,
      nameAr: 'بند / خدمة جديدة',
      nameEn: 'New Service / Item',
      techTermEn: 'Technical Specification',
      descriptionAr: 'وصف تفصيلي للبند أو الخدمة.',
      descriptionEn: 'Detailed description of the item or service.',
      unitAr: 'عدد',
      unitEn: 'Unit',
      image: sortedCategories.find((c) => c.id === defaultCat)?.image ?? '',
      sortOrder: items.length + 1,
    };
    onSaveItems([next, ...items]);
    onNotify(isEn ? 'New sub-item added.' : 'تمت إضافة بند فرعي جديد.');
  };

  const handleUpdateItem = (id: string, patch: Partial<CatalogItem>) => {
    onSaveItems(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleDeleteItem = (id: string) => {
    onSaveItems(items.filter((it) => it.id !== id));
  };

  const handleItemImageUpload = async (id: string, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      handleUpdateItem(id, { image: dataUrl });
      onNotify(isEn ? 'Item image updated.' : 'تم تحديث صورة البند بنجاح.');
    } catch {
      onNotify(isEn ? 'Failed to upload image.' : 'تعذر قراءة ملف الصورة.');
    }
  };

  const visibleItems = items.filter((it) =>
    filterCatId === 'all' ? true : it.mainCategoryId === filterCatId
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E2DC] pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSection('categories')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-sm cursor-pointer ${
              section === 'categories'
                ? 'bg-[#141413] text-white'
                : 'bg-white border border-[#E2E2DC] text-[#5F5F59] hover:text-[#141413]'
            }`}
          >
            {isEn ? `Main Departments (${sortedCategories.length})` : `الأقسام الرئيسية (${sortedCategories.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSection('items')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-sm cursor-pointer ${
              section === 'items'
                ? 'bg-[#141413] text-white'
                : 'bg-white border border-[#E2E2DC] text-[#5F5F59] hover:text-[#141413]'
            }`}
          >
            {isEn ? `Sub-items (${items.length})` : `الأقسام الفرعية والبنود (${items.length})`}
          </button>
        </div>

        <button
          type="button"
          disabled={!isCloudAdmin || isPublishingCatalog}
          onClick={() => void onPublishCatalog()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>
            {isPublishingCatalog
              ? isEn
                ? 'Publishing...'
                : 'جارٍ النشر...'
              : isEn
                ? 'Publish Catalog to All Apps'
                : 'نشر الأقسام والبنود والصور للجميع'}
          </span>
        </button>
      </div>

      {!isCloudAdmin && (
        <p className="text-[11px] text-[#5F5F59] leading-relaxed bg-[#F2F2EE] border border-[#E2E2DC] rounded-sm px-3.5 py-2">
          {isEn
            ? 'Connect Google above to publish new departments, sub-items, and uploaded images directly to all customers.'
            : 'اربط حساب جوجل بالأعلى لنشر أي قسم رئيسي أو فرعي أو صورة جديدة مباشرة لتطبيقات العملاء.'}
        </p>
      )}

      {section === 'categories' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAddCategory}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add Main Department' : 'إضافة قسم رئيسي'}</span>
            </button>
          </div>

          {sortedCategories.map((cat, idx) => (
            <div
              key={cat.id}
              className="bg-white border border-[#E2E2DC] rounded-sm p-4 space-y-3"
            >
              <div className="flex items-start gap-4">
                <div className="w-24 h-20 rounded-sm overflow-hidden bg-[#F2F2EE] shrink-0 relative border border-[#E2E2DC]">
                  <SafeImage
                    src={cat.image}
                    alt={cat.nameAr}
                    fallbackLabel={cat.nameAr}
                    className="w-full h-full object-cover"
                  />
                  <label className="absolute inset-0 bg-[#141413]/45 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleCategoryImageUpload(cat.id, e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="block text-[#5F5F59] mb-1">
                      {isEn ? 'Name (Arabic)' : 'اسم القسم (عربي)'}
                    </label>
                    <input
                      type="text"
                      value={cat.nameAr}
                      onChange={(e) => handleUpdateCategory(cat.id, { nameAr: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[#5F5F59] mb-1">
                      {isEn ? 'Name (English)' : 'اسم القسم (إنجليزي)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={cat.nameEn}
                      onChange={(e) => handleUpdateCategory(cat.id, { nameEn: e.target.value })}
                      className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[#5F5F59] mb-1">
                      {isEn ? 'Description (Arabic)' : 'الوصف المختصر (عربي)'}
                    </label>
                    <input
                      type="text"
                      value={cat.descriptionAr}
                      onChange={(e) =>
                        handleUpdateCategory(cat.id, { descriptionAr: e.target.value })
                      }
                      className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#E2E2DC] flex items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 text-[#2F4838] font-medium cursor-pointer hover:underline">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Upload image' : 'تغيير صورة القسم'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleCategoryImageUpload(cat.id, e.target.files?.[0])}
                  />
                </label>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveCategory(idx, -1)}
                    aria-label={isEn ? 'Move up' : 'تحريك لأعلى'}
                    className="w-8 h-8 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedCategories.length - 1}
                    onClick={() => handleMoveCategory(idx, 1)}
                    aria-label={isEn ? 'Move down' : 'تحريك لأسفل'}
                    className="w-8 h-8 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#141413] hover:bg-[#EFEFEC] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    aria-label={isEn ? `Delete ${cat.nameEn}` : `حذف ${cat.nameAr}`}
                    className="w-8 h-8 border border-[#E2E2DC] rounded-sm flex items-center justify-center text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={filterCatId}
              onChange={(e) => setFilterCatId(e.target.value)}
              aria-label={isEn ? 'Filter by department' : 'تصفية حسب القسم الرئيسي'}
              className="h-9 px-3 bg-white border border-[#E2E2DC] rounded-sm text-xs font-medium cursor-pointer"
            >
              <option value="all">{isEn ? 'All Departments' : 'جميع الأقسام الرئيسية'}</option>
              {sortedCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isEn ? c.nameEn : c.nameAr}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add Sub-item' : 'إضافة بند فرعي'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {visibleItems.map((it) => (
              <div
                key={it.id}
                className="bg-white border border-[#E2E2DC] rounded-sm p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-24 h-20 rounded-sm overflow-hidden bg-[#F2F2EE] shrink-0 relative border border-[#E2E2DC]">
                    <SafeImage
                      src={it.image}
                      alt={it.nameAr}
                      fallbackLabel={it.nameAr}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <label className="block text-[#5F5F59] mb-1">
                        {isEn ? 'Title (Arabic)' : 'اسم البند (عربي)'}
                      </label>
                      <input
                        type="text"
                        value={it.nameAr}
                        onChange={(e) => handleUpdateItem(it.id, { nameAr: e.target.value })}
                        className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[#5F5F59] mb-1">
                        {isEn ? 'English Technical Term' : 'المصطلح الفني الإنجليزي'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={it.techTermEn}
                        onChange={(e) => handleUpdateItem(it.id, { techTermEn: e.target.value })}
                        className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[#5F5F59] mb-1">
                        {isEn ? 'Department' : 'القسم الرئيسي'}
                      </label>
                      <select
                        value={it.mainCategoryId}
                        onChange={(e) =>
                          handleUpdateItem(it.id, { mainCategoryId: e.target.value })
                        }
                        className="w-full h-9 px-2 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                      >
                        {sortedCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {isEn ? c.nameEn : c.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#5F5F59] mb-1">
                        {isEn ? 'Unit (Arabic)' : 'الوحدة الافتراضية'}
                      </label>
                      <input
                        type="text"
                        value={it.unitAr}
                        onChange={(e) => handleUpdateItem(it.id, { unitAr: e.target.value })}
                        className="w-full h-9 px-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[#5F5F59] mb-1">
                        {isEn ? 'Description (Arabic)' : 'الوصف التفصيلي'}
                      </label>
                      <textarea
                        rows={2}
                        value={it.descriptionAr}
                        onChange={(e) =>
                          handleUpdateItem(it.id, { descriptionAr: e.target.value })
                        }
                        className="w-full p-2.5 bg-[#F8F8F6] border border-[#E2E2DC] rounded-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#E2E2DC] flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-1.5 text-[#2F4838] font-medium cursor-pointer hover:underline">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Upload independent image' : 'رفع صورة مستقلة للبند'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleItemImageUpload(it.id, e.target.files?.[0])}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(it.id)}
                    className="inline-flex items-center gap-1 text-[#991B1B] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Delete' : 'حذف البند'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
