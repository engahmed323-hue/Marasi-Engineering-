import assert from 'node:assert/strict';
import test from 'node:test';
import { CompanySettings, RfqQuoteRecord } from '../types/store.ts';
import {
  buildClientQuoteCloudPayload,
  buildPublicSettingsCloudPayload,
  isVerifiedOwnerEmail,
  sanitizeLineItemForCloud,
} from './firestorePayloads.ts';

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
  logoImage: 'data:image/png;base64,HUGE',
  watermarkImage: 'data:image/jpeg;base64,HUGE',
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

test('buildPublicSettingsCloudPayload excludes base64 images and bounds arrays', () => {
  const payload = buildPublicSettingsCloudPayload(
    {
      ...SAMPLE_SETTINGS,
      mobileNumbers: Array.from({ length: 20 }, (_, i) => `010000000${i}`),
      whatsappNumbers: ['201000000000', '  '],
    },
    'SERVER_TS'
  );

  assert.equal('logoImage' in payload, false);
  assert.equal('watermarkImage' in payload, false);
  assert.equal((payload.mobileNumbers as string[]).length, 12);
  assert.deepEqual(payload.whatsappNumbers, ['201000000000']);
  assert.equal(payload.updatedAt, 'SERVER_TS');
});
