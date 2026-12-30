import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTelUrl,
  calculateLineTotal,
  calculateQuoteTotals,
  filterCatalogItems,
  formatMoneyAmount,
  formatQuoteRefNumber,
  getEffectiveMobileNumbers,
  getEffectiveWhatsAppNumbers,
  reorderList,
  validateBackupPayload,
  verifyAdminPin,
} from './rfqLogic';
import type { CatalogItem, CompanySettings, RfqLineItem } from '../types/store';

test('calculateLineTotal handles priced, unpriced, and fractional values', () => {
  assert.equal(calculateLineTotal(250, 4), 1000);
  assert.equal(calculateLineTotal(null, 5), 0);
  assert.equal(calculateLineTotal(undefined, 3), 0);
  assert.equal(calculateLineTotal(12.5, 3), 37.5);
  assert.equal(calculateLineTotal(100, 0), 0);
});

test('calculateQuoteTotals tracks unpriced vs priced items accurately', () => {
  const unpricedItems: RfqLineItem[] = [
    { id: '1', isCustom: false, description: 'Gate Valve', unit: 'عدد', quantity: 2, unitPrice: null },
    { id: '2', isCustom: true, description: 'Custom Pipe', unit: 'متر', quantity: 10, unitPrice: null },
  ];
  const res1 = calculateQuoteTotals(unpricedItems);
  assert.equal(res1.subtotal, 0);
  assert.equal(res1.hasAnyPrice, false);
  assert.equal(res1.allPriced, false);

  const partialItems: RfqLineItem[] = [
    { id: '1', isCustom: false, description: 'Gate Valve', unit: 'عدد', quantity: 2, unitPrice: 1500 },
    { id: '2', isCustom: true, description: 'Custom Pipe', unit: 'متر', quantity: 10, unitPrice: null },
  ];
  const res2 = calculateQuoteTotals(partialItems);
  assert.equal(res2.subtotal, 3000);
  assert.equal(res2.pricedCount, 1);
  assert.equal(res2.hasAnyPrice, true);
  assert.equal(res2.allPriced, false);

  const fullItems: RfqLineItem[] = [
    { id: '1', isCustom: false, description: 'Gate Valve', unit: 'عدد', quantity: 2, unitPrice: 1500 },
    { id: '2', isCustom: true, description: 'Custom Pipe', unit: 'متر', quantity: 10, unitPrice: 200 },
  ];
  const res3 = calculateQuoteTotals(fullItems);
  assert.equal(res3.subtotal, 5000);
  assert.equal(res3.allPriced, true);
});

test('formatQuoteRefNumber pads sequence numbers cleanly', () => {
  assert.equal(formatQuoteRefNumber(0, 2026), 'MRS-2026-0001');
  assert.equal(formatQuoteRefNumber(41, 2026), 'MRS-2026-0042');
});

test('reorderList moves elements up and down safely without mutation', () => {
  const arr = ['a', 'b', 'c'];
  assert.deepEqual(reorderList(arr, 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(reorderList(arr, 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(reorderList(arr, 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(arr, ['a', 'b', 'c']);
});

test('filterCatalogItems filters by main category and bilingual search query', () => {
  const items: CatalogItem[] = [
    {
      id: 'i1',
      mainCategoryId: 'eng',
      nameAr: 'تغيير مواسير المبادلات الحرارية',
      nameEn: 'Heat Exchanger Retubing',
      techTermEn: 'Heat Exchanger Retubing',
      descriptionAr: 'تبديل المواسير',
      descriptionEn: 'Retubing',
      unitAr: 'عملية',
      unitEn: 'Job',
      image: '',
      sortOrder: 1,
    },
    {
      id: 'i2',
      mainCategoryId: 'sup',
      nameAr: 'مزيل الصدأ',
      nameEn: 'Rust Remover',
      techTermEn: 'Rust Remover',
      descriptionAr: 'مادة كيميائية صناعية',
      descriptionEn: 'Industrial solvent',
      unitAr: 'لتر',
      unitEn: 'Liter',
      image: '',
      sortOrder: 2,
    },
  ];
  assert.equal(filterCatalogItems(items, 'eng', '').length, 1);
  assert.equal(filterCatalogItems(items, 'all', 'retubing')[0]?.id, 'i1');
  assert.equal(filterCatalogItems(items, 'all', 'الصدأ')[0]?.id, 'i2');
  assert.equal(filterCatalogItems(items, 'sup', 'boiler').length, 0);
});

test('verifyAdminPin defaults to 12345 and respects custom pin', () => {
  assert.equal(verifyAdminPin('12345', null), true);
  assert.equal(verifyAdminPin('0000', null), false);
  assert.equal(verifyAdminPin('99887', '99887'), true);
  assert.equal(verifyAdminPin('12345', '99887'), false);
});

test('formatMoneyAmount displays dash for unpriced items', () => {
  assert.equal(formatMoneyAmount(null, 'ج.م', 'ar'), '—');
  assert.equal(formatMoneyAmount(12500, 'ج.م', 'ar'), '12,500 ج.م');
});

test('validateBackupPayload accepts valid JSON payload and rejects broken data', () => {
  assert.equal(validateBackupPayload(null), false);
  assert.equal(validateBackupPayload({ version: 1 }), false);
  assert.equal(
    validateBackupPayload({
      version: 1,
      exportedAt: '2026-12-29T00:00:00Z',
      settings: { companyNameAr: 'مراسي', companyNameEn: 'Marasi' },
      mainCategories: [],
      items: [],
      quotes: [],
    }),
    true
  );
});

test('contact helpers build tel URLs and fallback cleanly to legacy single fields', () => {
  assert.equal(buildTelUrl('+20 100-555-0199'), 'tel:+201005550199');
  assert.equal(buildTelUrl('02-2505-1234'), 'tel:0225051234');
  assert.equal(buildTelUrl('123'), null);

  const baseSettings = {
    companyNameAr: 'مراسي',
    companyNameEn: 'Marasi',
    addressAr: '',
    addressEn: '',
    taxRegNumber: '',
    phone: '01000000001',
    email: '',
    whatsappNumber: '201000000002',
    currencyAr: 'ج.م',
    currencyEn: 'EGP',
    logoImage: '',
    watermarkImage: '',
    preambleAr: '',
    preambleEn: '',
    termsAr: '',
    termsEn: '',
  } as CompanySettings;

  assert.deepEqual(getEffectiveMobileNumbers(baseSettings), ['01000000001']);
  assert.deepEqual(getEffectiveWhatsAppNumbers(baseSettings), ['201000000002']);

  const withLists: CompanySettings = {
    ...baseSettings,
    mobileNumbers: ['01011111111', '  ', '01222222222'],
    whatsappNumbers: ['201011111111', '201555555555'],
  };
  assert.deepEqual(getEffectiveMobileNumbers(withLists), ['01011111111', '01222222222']);
  assert.deepEqual(getEffectiveWhatsAppNumbers(withLists), ['201011111111', '201555555555']);

  const withLandlineOnly: CompanySettings = {
    ...baseSettings,
    landline: '0225051234',
    phone: '0225051234',
    mobileNumbers: [],
    whatsappNumbers: [],
  };
  assert.deepEqual(getEffectiveMobileNumbers(withLandlineOnly), []);
  assert.deepEqual(getEffectiveWhatsAppNumbers(withLandlineOnly), []);
});
