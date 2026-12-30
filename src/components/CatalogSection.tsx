import { ArrowLeft, ArrowRight, Plus, Search, X, ZoomIn } from 'lucide-react';
import { filterCatalogItems } from '../utils/rfqLogic';
import { CatalogItem, Language, MainCategory } from '../types/store';
import { SafeImage } from './SafeImage';

interface CatalogSectionProps {
  lang: Language;
  mainCategories: MainCategory[];
  items: CatalogItem[];
  activeMainCategoryId: string | 'all' | null;
  searchQuery: string;
  isAdmin: boolean;
  onSelectMainCategory: (categoryId: string | 'all' | null) => void;
  onSearchChange: (value: string) => void;
  onOpenItem: (item: CatalogItem) => void;
  onQuickAddItem: (item: CatalogItem) => void;
  onOpenCustomItem: () => void;
  onOpenAdmin: () => void;
}

export function CatalogSection({
  lang,
  mainCategories,
  items,
  activeMainCategoryId,
  searchQuery,
  isAdmin,
  onSelectMainCategory,
  onSearchChange,
  onOpenItem,
  onQuickAddItem,
  onOpenCustomItem,
  onOpenAdmin,
}: CatalogSectionProps) {
  const isEn = lang === 'en';
  const ForwardArrow = isEn ? ArrowRight : ArrowLeft;
  const sortedCategories = [...mainCategories].sort((a, b) => a.sortOrder - b.sortOrder);

  const hasSearch = searchQuery.trim().length > 0;
  const effectiveCategory = hasSearch ? 'all' : activeMainCategoryId;
  const filteredItems =
    effectiveCategory === null ? [] : filterCatalogItems(items, effectiveCategory, searchQuery);

  const activeCategoryObj =
    effectiveCategory && effectiveCategory !== 'all'
      ? sortedCategories.find((c) => c.id === effectiveCategory) ?? null
      : null;

  return (
    <section id="departments" className="py-10 lg:py-14 min-h-[75vh]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        {/* Clean Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-6 border-b border-[#E2E2DC]">
          <div>
            <p className="text-xs font-medium text-[#5F5F59] mb-1.5">
              {isEn ? 'Departments & Catalog' : 'الأقسام الرئيسية'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141413] leading-tight">
              {hasSearch
                ? isEn
                  ? 'Search Results'
                  : 'نتائج البحث'
                : activeCategoryObj
                  ? isEn
                    ? activeCategoryObj.nameEn
                    : activeCategoryObj.nameAr
                  : isEn
                    ? 'All Services & Supplies'
                    : 'جميع الخدمات والتوريدات'}
            </h1>
            {activeCategoryObj && !hasSearch && (
              <p className="text-sm text-[#5F5F59] mt-2 max-w-[60ch] leading-relaxed">
                {isEn ? activeCategoryObj.descriptionEn : activeCategoryObj.descriptionAr}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-3.5 py-2 bg-[#2F4838] text-white text-xs font-medium rounded-sm hover:bg-[#24382B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isEn ? 'Manage Catalog' : 'إدارة الأقسام والبنود'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCustomItem}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E2E2DC] text-[#141413] text-xs font-medium rounded-sm hover:border-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#2F4838]" strokeWidth={1.75} />
              <span>{isEn ? 'Custom Item' : 'إضافة بند مخصص'}</span>
            </button>
          </div>
        </div>

        {/* Search & Compact Department Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => onSelectMainCategory('all')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMainCategoryId === 'all' && !hasSearch
                  ? 'bg-[#141413] text-white'
                  : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
              }`}
            >
              {isEn ? `All (${items.length})` : `جميع البنود (${items.length})`}
            </button>
            {sortedCategories.map((cat) => {
              const active = activeMainCategoryId === cat.id && !hasSearch;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectMainCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-white'
                      : 'text-[#5F5F59] hover:text-[#141413] hover:bg-[#EFEFEC]'
                  }`}
                >
                  {isEn ? cat.nameEn : cat.nameAr}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64 shrink-0">
            <Search
              className={`w-4 h-4 text-[#5F5F59] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                isEn ? 'left-3' : 'right-3'
              }`}
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={isEn ? 'Search service or part...' : 'ابحث عن خدمة أو صنف...'}
              aria-label={isEn ? 'Search catalog items' : 'البحث في البنود والخدمات'}
              className={`w-full h-10 bg-white border border-[#E2E2DC] rounded-sm text-sm text-[#141413] placeholder:text-[#8E8D87] focus:border-[#2F4838] transition-colors ${
                isEn ? 'pl-9 pr-8' : 'pr-9 pl-8'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                className={`absolute top-1/2 -translate-y-1/2 text-[#5F5F59] hover:text-[#141413] cursor-pointer ${
                  isEn ? 'right-2.5' : 'left-2.5'
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-Categories Panel */}
        {effectiveCategory === null ? (
          <div className="py-12 px-6 text-center bg-white border border-[#E2E2DC] rounded-sm">
            <p className="font-display text-xl font-bold text-[#141413] mb-2">
              {isEn ? 'Choose a department above' : 'اختر أحد الأقسام الرئيسية أعلاه'}
            </p>
            <p className="text-sm text-[#5F5F59] mb-5">
              {isEn
                ? 'Click any main department to reveal its sub-services, or add a custom item directly.'
                : 'اضغط على أي قسم رئيسي لعرض جميع بنوده الفرعية، أو أضف بنداً مخصصاً مباشرة.'}
            </p>
            <button
              type="button"
              onClick={() => onSelectMainCategory('all')}
              className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
            >
              {isEn ? 'Show all items' : 'عرض جميع البنود'}
            </button>
          </div>
        ) : (
          <>
            {!hasSearch && (
              <div className="mb-6 flex items-center justify-end">
                <span className="text-xs text-[#5F5F59] tabular-nums shrink-0">
                  {isEn
                    ? `${filteredItems.length} items available`
                    : `${filteredItems.length} بنود متاحة للتسعير`}
                </span>
              </div>
            )}

            {filteredItems.length === 0 ? (
              <div className="py-16 px-6 text-center border border-[#E2E2DC] bg-white rounded-sm">
                <p className="font-display text-2xl font-bold text-[#141413] mb-2">
                  {isEn ? 'No matching items found' : 'لم نعثر على بند مطابق لبحثك'}
                </p>
                <p className="text-sm text-[#5F5F59] mb-6 max-w-md mx-auto">
                  {isEn
                    ? 'You can add any custom service or industrial part directly to your quotation request.'
                    : 'يمكنك إضافة أي خدمة أو قطعة غيار غير موجودة بالقائمة مباشرة كبند مخصص.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      onSelectMainCategory('all');
                    }}
                    className="px-5 py-2.5 border border-[#E2E2DC] bg-white text-[#141413] text-sm font-medium rounded-sm hover:border-[#141413] transition-colors cursor-pointer"
                  >
                    {isEn ? 'Reset Search' : 'إظهار جميع البنود'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCustomItem}
                    className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
                  >
                    {isEn ? 'Add Custom Item' : 'إضافة بند مخصص'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11">
                {filteredItems.map((item) => {
                  const title = isEn ? item.nameEn : item.nameAr;
                  const unit = isEn ? item.unitEn : item.unitAr;
                  const parentCat = sortedCategories.find((c) => c.id === item.mainCategoryId);
                  const parentName = parentCat
                    ? isEn
                      ? parentCat.nameEn
                      : parentCat.nameAr
                    : '';

                  return (
                    <article
                      key={item.id}
                      className="group flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="relative aspect-[4/3] bg-[#F2F2EE] overflow-hidden rounded-sm mb-4 border border-[#E2E2DC]/80">
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="block w-full h-full cursor-pointer text-start"
                          aria-label={
                            isEn ? `Inspect and zoom ${title}` : `معاينة وتكبير ${title}`
                          }
                        >
                          <SafeImage
                            src={item.image}
                            alt={title}
                            fallbackLabel={title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          aria-label={isEn ? `Zoom image of ${title}` : `تكبير صورة ${title}`}
                          className={`absolute bottom-3 w-8 h-8 rounded-sm bg-white/92 border border-[#E2E2DC] text-[#141413] hover:bg-[#141413] hover:text-white transition-colors flex items-center justify-center cursor-pointer ${
                            isEn ? 'right-3' : 'left-3'
                          }`}
                        >
                          <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#5F5F59] mb-1.5">
                        <span className="truncate">{parentName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="shrink-0">{unit}</span>
                      </div>

                      <h4 className="text-base font-semibold text-[#141413] leading-snug mb-1">
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="text-start hover:text-[#2F4838] transition-colors cursor-pointer"
                        >
                          {title}
                        </button>
                      </h4>

                      {item.techTermEn && (
                        <p
                          className="text-xs text-[#5F5F59] mb-4 line-clamp-1 font-medium"
                          dir="ltr"
                          style={{ textAlign: isEn ? 'left' : 'right' }}
                        >
                          {item.techTermEn}
                        </p>
                      )}

                      <div className="mt-auto pt-3 border-t border-[#E2E2DC] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="text-xs font-medium text-[#5F5F59] hover:text-[#141413] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {isEn ? 'Details & Qty' : 'التفاصيل والكمية'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAddItem(item)}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#141413] hover:text-[#2F4838] py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                          <span>{isEn ? 'Add to RFQ' : 'أضف للطلب'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}

                {/* Signature Dark Editorial Card for Custom Item */}
                <article className="flex flex-col justify-between bg-[#141413] text-[#F8F8F6] rounded-sm p-7 min-h-[300px]">
                  <div>
                    <p className="text-xs text-[#F8F8F6]/70 mb-4">
                      {isEn ? 'Custom Specification' : 'بند غير مدرج بالقائمة'}
                    </p>
                    <h4
                      className="font-display text-2xl font-bold leading-[1.3] mb-3"
                      style={{ textWrap: 'balance' }}
                    >
                      {isEn
                        ? 'Need a custom service or unlisted spare part?'
                        : 'هل لديك بند أو مقاس خاص غير موجود؟'}
                    </h4>
                    <p className="text-sm text-[#F8F8F6]/75 leading-[1.75]">
                      {isEn
                        ? 'Describe the required item, unit, and quantity directly and include it in your official A4 quotation request.'
                        : 'يمكنك إضافة توصيف البند والوحدة والكمية مباشرة لإدراجه في جدول طلب عرض السعر الرسمي.'}
                    </p>
                  </div>

                  <div className="pt-5 mt-6 border-t border-white/15 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#F8F8F6]/70">
                      {isEn ? 'Priced by Admin' : 'يُسعَّر من الإدارة'}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenCustomItem}
                      className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#C5D5CA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{isEn ? 'Add Custom Item' : 'إضافة بند مخصص'}</span>
                      <ForwardArrow className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    </button>
                  </div>
                </article>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
