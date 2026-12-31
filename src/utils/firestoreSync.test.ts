import assert from 'node:assert/strict';
import test from 'node:test';
import { CompanySettings, RfqQuoteRecord } from '../types/store.ts';
import {
  buildAdminPinCloudPayload,
  buildAnnouncementCloudPayload,
  buildCatalogCategoryCloudPayload,
  buildCatalogItemCloudPayload,
  buildClientQuoteCloudPayload,
  buildIntroAudioCloudPayload,
  buildPublicSettingsCloudPayload,
  isVerifiedOwnerEmail,
  MAX_INTRO_AUDIO_CHARS,
  MAX_LOGO_IMAGE_CHARS,
  sanitizeLineItemForCloud,
} from './firestorePayloads.ts';
import {
  createAdminPinConfig,
  isValidPinConfig,
  verifyPinAgainstConfig,
} from './pinCrypto.ts';

const SAMPLE_SETTINGS: CompanySettings = {
  companyNameAr: 'مراسي للخدمات الهندسية والتوريدات',
  companyNameEn: 'Marasi Engineering Services & Supplies',
  addressAr: 'القاهرة، مصر',
  addressEn: 'Cairo, Egypt',
  taxRegNumber: '',
  phone: '01000000000',
  landline: '0220000000',
  mobileNumbers: ['01000000000'],
  whatsappNumbers: ['201000000000'],
  email: 'info@marasi.eg',
  whatsappNumber: '201000000000',
  currencyAr: 'ج.م',
  currencyEn: 'EGP',
  logoImage: './icon.jpg',
  watermarkImage: 'https://example.com/bg.jpg',
  preambleAr: 'دباجة',
  preambleEn: 'Preamble',
  termsAr: 'شروط',
  termsEn: 'Terms',
};

test('isVerifiedOwnerEmail requires exact owner email and emailVerified true', () => {
  assert.equal(isVerifiedOwnerEmail('eng.ahmed323@gmail.com', true), true);
  assert.equal(isVerifiedOwnerEmail('ENG.AHMED323@GMAIL.COM', true), true);
  assert.equal(isVerifiedOwnerEmail('eng.ahmed323@gmail.com', false), false);
  assert.equal(isVerifiedOwnerEmail('attacker@gmail.com', true), false);
  assert.equal(isVerifiedOwnerEmail(null, true), false);
});

test('sanitizeLineItemForCloud strips images and enforces null price for client submissions', () => {
  const clean = sanitizeLineItemForCloud(
    {
      id: 'bad id!@#',
      isCustom: false,
      description: 'X'.repeat(500),
      unit: 'عدد',
      quantity: 3,
      unitPrice: 9999,
      image: 'data:image/png;base64,AAAA',
    },
    true
  );

  assert.equal(clean.id, 'bad-id---');
  assert.equal((clean.description as string).length, 400);
  assert.equal(clean.unitPrice, null);
  assert.equal('image' in clean, false);
});

test('buildClientQuoteCloudPayload forces pending status, client source, zero subtotal, and <= 50 items', () => {
  const quote: RfqQuoteRecord = {
    id: 'q-123-abc',
    refNumber: 'MRS-2026-0001',
    createdAt: '2026-12-30T10:00:00.000Z',
    status: 'priced',
    source: 'admin',
    customer: {
      companyName: 'Nile Co',
      contactName: 'Ahmed',
      phone: '01000000000',
      email: 'client@example.com',
      address: 'Cairo',
      notes: 'Urgent',
    },
    items: Array.from({ length: 60 }, (_, idx) => ({
      id: `line-${idx}`,
      isCustom: true,
      description: `Item ${idx}`,
      unit: 'عدد',
      quantity: 2,
      unitPrice: 500,
    })),
    preamble: 'Intro',
    terms: 'Terms',
    currency: 'ج.م',
    subtotal: 60000,
    lang: 'ar',
  };

  const payload = buildClientQuoteCloudPayload(quote, 'SERVER_TS');
  assert.equal(payload.status, 'pending');
  assert.equal(payload.source, 'client');
  assert.equal(payload.subtotal, 0);
  assert.equal(payload.createdAt, 'SERVER_TS');
  assert.equal(payload.updatedAt, 'SERVER_TS');
  assert.equal((payload.items as unknown[]).length, 50);
  assert.equal((payload.items as Record<string, unknown>[])[0].unitPrice, null);
});

test('buildPublicSettingsCloudPayload allows bounded images, drops oversized blobs, and bounds arrays', () => {
  const okPayload = buildPublicSettingsCloudPayload(
    {
      ...SAMPLE_SETTINGS,
      mobileNumbers: Array.from({ length: 20 }, (_, i) => `010000000${i}`),
      whatsappNumbers: ['201000000000', '  '],
    },
    'SERVER_TS',
    {
      logoImage: './icon.jpg',
      watermarkImage: 'X'.repeat(300_000),
    }
  );

  assert.equal(okPayload.logoImage, './icon.jpg');
  assert.equal('watermarkImage' in okPayload, false);
  assert.equal((okPayload.mobileNumbers as string[]).length, 12);
  assert.deepEqual(okPayload.whatsappNumbers, ['201000000000']);
  assert.equal(okPayload.updatedAt, 'SERVER_TS');

  const droppedLogo = buildPublicSettingsCloudPayload(SAMPLE_SETTINGS, 'SERVER_TS', {
    logoImage: 'A'.repeat(MAX_LOGO_IMAGE_CHARS + 10),
  });
  assert.equal('logoImage' in droppedLogo, false);
});

test('catalog payload builders clamp IDs, bounds, and images cleanly', () => {
  const cat = buildCatalogCategoryCloudPayload(
    {
      id: 'cat new!',
      nameAr: 'قسم جديد',
      nameEn: 'New Dept',
      descriptionAr: 'وصف',
      descriptionEn: 'Desc',
      image: './icon.jpg',
      sortOrder: 1,
    },
    3,
    'SERVER_TS',
    './icon.jpg'
  );
  assert.equal(cat.id, 'cat-new-');
  assert.equal(cat.sortOrder, 3);
  assert.equal(cat.image, './icon.jpg');

  const item = buildCatalogItemCloudPayload(
    {
      id: 'item 1!',
      mainCategoryId: 'cat new!',
      nameAr: 'بند جديد',
      nameEn: 'New Item',
      techTermEn: 'Spec',
      descriptionAr: 'تفاصيل',
      descriptionEn: 'Details',
      unitAr: 'عدد',
      unitEn: 'Unit',
      image: 'X'.repeat(200_000),
      sortOrder: 1,
      notesAr: 'ملاحظة',
    },
    1,
    'SERVER_TS',
    'X'.repeat(200_000)
  );
  assert.equal(item.id, 'item-1-');
  assert.equal(item.mainCategoryId, 'cat-new-');
  assert.equal(item.image, '');
  assert.equal(item.notesAr, 'ملاحظة');
  assert.equal('notesEn' in item, false);
});

test('announcement and admin PIN hash payload builders enforce bounds and valid formats', () => {
  const news = buildAnnouncementCloudPayload(
    {
      id: 'news 2026!',
      titleAr: 'تهنئة بالعام الجديد',
      titleEn: 'Happy New Year',
      bodyAr: 'كل عام وأنتم بخير',
      bodyEn: 'Wishing you success',
      category: 'greeting',
      publishedAt: '2026-12-30',
      active: true,
      sortOrder: 2,
      image: 'data:image/jpeg;base64,/9j/4AAQ',
    },
    1,
    'SERVER_TS'
  );
  assert.equal(news.id, 'news-2026-');
  assert.equal(news.category, 'greeting');
  assert.equal(news.active, true);
  assert.equal(news.sortOrder, 1);
  assert.equal(news.image, 'data:image/jpeg;base64,/9j/4AAQ');

  const oversizedNews = buildAnnouncementCloudPayload(
    {
      id: 'news-big',
      titleAr: 'خبر',
      titleEn: '',
      bodyAr: '',
      bodyEn: '',
      category: 'news',
      publishedAt: '2026-12-30',
      active: true,
      sortOrder: 1,
      image: 'X'.repeat(200_000),
    },
    1,
    'SERVER_TS'
  );
  assert.equal(oversizedNews.image, '');

  const pinPayload = buildAdminPinCloudPayload(
    {
      pinHash: 'A'.repeat(64),
      pinSalt: 'B'.repeat(32),
      iterations: 999_999,
    },
    'SERVER_TS'
  );
  assert.equal(pinPayload.pinHash, 'a'.repeat(64));
  assert.equal(pinPayload.pinSalt, 'b'.repeat(32));
  assert.equal(pinPayload.iterations, 300_000);
});

test('createAdminPinConfig hashes PIN with PBKDF2-SHA256 and rejects default/wrong PINs', async () => {
  const config = await createAdminPinConfig('Marasi#2027', 10_000);
  assert.equal(isValidPinConfig(config), true);
  assert.equal(await verifyPinAgainstConfig('Marasi#2027', config), true);
  assert.equal(await verifyPinAgainstConfig('12345', config), false);
  assert.equal(await verifyPinAgainstConfig('wrong', config), false);
});

test('intro settings clamp duration to 2..10s, volumes to 0..1, and sanitize custom audio URLs', () => {
  const payload = buildPublicSettingsCloudPayload(
    {
      ...SAMPLE_SETTINGS,
      introEnabled: true,
      introMusicEnabled: false,
      introVoiceEnabled: true,
      introMusicVolume: 5,
      introVoiceVolume: -1,
      introDurationSec: 25,
      introVoiceDelaySec: 12,
    },
    'SERVER_TS'
  );
  assert.equal(payload.introEnabled, true);
  assert.equal(payload.introMusicEnabled, false);
  assert.equal(payload.introVoiceEnabled, true);
  assert.equal(payload.introMusicVolume, 1);
  assert.equal(payload.introVoiceVolume, 0);
  assert.equal(payload.introDurationSec, 10);
  assert.equal(payload.introVoiceDelaySec, 8);

  const audioPayload = buildIntroAudioCloudPayload(
    {
      musicDataUrl: 'data:audio/mpeg;base64,SUQz',
      voiceDataUrl: 'https://evil.example/a.mp3',
    },
    'SERVER_TS'
  );
  assert.equal(audioPayload.musicDataUrl, 'data:audio/mpeg;base64,SUQz');
  assert.equal(audioPayload.voiceDataUrl, '');

  const oversized = buildIntroAudioCloudPayload(
    {
      musicDataUrl: 'data:audio/mpeg;base64,' + 'A'.repeat(MAX_INTRO_AUDIO_CHARS),
      voiceDataUrl: '',
    },
    'SERVER_TS'
  );
  assert.equal(oversized.musicDataUrl, '');
});
