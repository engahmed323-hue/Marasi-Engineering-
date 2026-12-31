import { AnnouncementCategory, Language } from '../types/store';

export function getAnnouncementCategoryLabel(
  category: AnnouncementCategory,
  lang: Language
): string {
  const isEn = lang === 'en';
  switch (category) {
    case 'offer':
      return isEn ? 'New Offer' : 'عرض جديد';
    case 'greeting':
      return isEn ? 'Greeting' : 'تهنئة ومناسبة';
    case 'new_item':
      return isEn ? 'New Item' : 'بند جديد';
    default:
      return isEn ? 'Important News' : 'خبر هام';
  }
}

export function getAnnouncementCategoryStyle(category: AnnouncementCategory): string {
  switch (category) {
    case 'offer':
      return 'bg-[#2F4838]/12 text-[#2F4838] border-[#2F4838]/25';
    case 'greeting':
      return 'bg-[#8B6F3A]/12 text-[#6B5328] border-[#8B6F3A]/25';
    case 'new_item':
      return 'bg-[#1E3A5F]/10 text-[#1E3A5F] border-[#1E3A5F]/20';
    default:
      return 'bg-[#141413]/8 text-[#141413] border-[#141413]/15';
  }
}

export const ANNOUNCEMENT_CATEGORIES: AnnouncementCategory[] = [
  'news',
  'offer',
  'greeting',
  'new_item',
];
