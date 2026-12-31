import { AnnouncementItem, CatalogItem, CompanySettings, MainCategory } from '../types/store';
import { MARASI_ASSETS, TECHNICAL_SCHEMATICS } from './assets';

export const DEFAULT_SETTINGS: CompanySettings = {
  companyNameAr: 'مراسي للخدمات الهندسية والتوريدات',
  companyNameEn: 'Marasi Engineering Services & Supplies',
  addressAr: 'المقطم، القاهرة، جمهورية مصر العربية',
  addressEn: 'Mokattam, Cairo, Arab Republic of Egypt',
  taxRegNumber: 'قيد التحديث',
  phone: '',
  landline: '',
  mobileNumbers: [],
  whatsappNumbers: [],
  email: '',
  whatsappNumber: '',
  currencyAr: 'ج.م',
  currencyEn: 'EGP',
  logoImage: MARASI_ASSETS.logo,
  watermarkImage: MARASI_ASSETS.heroWatermark,
  preambleAr:
    'تحية طيبة وبعد،، تتشرف شركة مراسي للخدمات الهندسية والتوريدات بتقديم عرض السعر المبدئي / الفني والمالي التالي وفقاً لطلبكم الكريم والبنود الموضحة أدناه:',
  preambleEn:
    'Dear Sir/Madam, Marasi Engineering Services & Supplies is pleased to submit our quotation for the requested engineering services and industrial supplies detailed below:',
  termsAr:
    '1. الأسعار الموضحة أعلاه غير شاملة ضريبة القيمة المضافة ما لم يُذكر خلاف ذلك.\n2. مدة صلاحية عرض السعر 15 يوماً من تاريخ الإصدار.\n3. مدة التنفيذ / التوريد تُحدد نهائياً بعد استلام أمر التوريد الرسمي.\n4. تخضع شروط الضمان والدفع للاتفاق التعاقدي المعتمد بين الطرفين.',
  termsEn:
    '1. Prices listed above exclude Value Added Tax (VAT) unless otherwise stated.\n2. This quotation is valid for 15 days from the issue date.\n3. Execution / delivery lead time is confirmed upon receipt of official Purchase Order.\n4. Warranty and payment terms are subject to the mutually approved agreement.',
  introEnabled: true,
  introMusicEnabled: true,
  introVoiceEnabled: true,
  introMusicVolume: 0.85,
  introVoiceVolume: 1,
  introDurationSec: 5.5,
  introVoiceDelaySec: 1.5,
};

export const DEFAULT_MAIN_CATEGORIES: MainCategory[] = [
  {
    id: 'engineering-services',
    nameAr: 'الخدمات الهندسية والصيانة',
    nameEn: 'Engineering Services & Maintenance',
    descriptionAr:
      'أعمال الصيانة الميكانيكية الدقيقة للبلوف، الطلمبات، المبادلات الحرارية، الغلايات، وكراسي التحميل وفق أعلى معايير الاعتمادية.',
    descriptionEn:
      'Precision mechanical maintenance for industrial valves, pumps, heat exchangers, boilers, and Babbitt bearings.',
    image: MARASI_ASSETS.engineeringCategory,
    sortOrder: 1,
  },
  {
    id: 'industrial-supplies',
    nameAr: 'التوريدات الصناعية وقطع الغيار',
    nameEn: 'Industrial Supplies & Spare Parts',
    descriptionAr:
      'توريد الكيماويات الصناعية، مواد التجليخ، الشحوم والزيوت، وقطع غيار البلوف والطلمبات ومستلزمات المبادلات والغلايات.',
    descriptionEn:
      'Supply of industrial chemicals, abrasives, lubricants, valve & pump spare parts, and heat exchanger consumables.',
    image: MARASI_ASSETS.suppliesCategory,
    sortOrder: 2,
  },
];

export const DEFAULT_CATALOG_ITEMS: CatalogItem[] = [
  // القسم الرئيسي الأول: الخدمات الهندسية والصيانة (7 بنود)
  {
    id: 'eng-valves',
    mainCategoryId: 'engineering-services',
    nameAr: 'صيانة جميع أنواع البلوف (Gate، Butterfly، Ball، إلخ)',
    nameEn: 'All Valve Types Maintenance',
    techTermEn: 'Gate, Butterfly, Ball & Control Valves',
    descriptionAr:
      'فك وفحص وتجليخ القواعد والأسطح المعدنية، استبدال الحشوات والجوانات، إعادة التجميع واختبار الضغط الهيدروليكي لجميع أنواع البلوف الصناعية.',
    descriptionEn:
      'Disassembly, inspection, seat lapping, packing & gasket replacement, reassembly, and hydro-testing for Gate, Butterfly, Ball, and Globe valves.',
    unitAr: 'بلف / عدد',
    unitEn: 'Unit',
    image: MARASI_ASSETS.engineeringCategory,
    sortOrder: 1,
    notesAr: 'متاح التنفيذ داخل الورشة أو بالموقع',
    notesEn: 'Available in-workshop or on-site',
  },
  {
    id: 'eng-pumps',
    mainCategoryId: 'engineering-services',
    nameAr: 'صيانة جميع أنواع الطلمبات',
    nameEn: 'All Pump Types Maintenance',
    techTermEn: 'Industrial Pumps Overhaul & Repair',
    descriptionAr:
      'عمرة شاملة للطلمبات الصناعية، فحص الأعمدة والريش والميكانيكال سيل، وزن الاتزان الديناميكي وإعادة الضبط والمحاذاة.',
    descriptionEn:
      'Complete overhaul for industrial pumps including shaft & impeller inspection, mechanical seal replacement, dynamic balancing, and alignment.',
    unitAr: 'طلمبة / عملية',
    unitEn: 'Job',
    image: TECHNICAL_SCHEMATICS.pumps,
    sortOrder: 2,
    notesAr: 'تقرير فني قبل وبعد الصيانة',
    notesEn: 'Technical inspection report included',
  },
  {
    id: 'eng-heat-exchanger',
    mainCategoryId: 'engineering-services',
    nameAr: 'تغيير مواسير المبادلات الحرارية',
    nameEn: 'Heat Exchanger Retubing',
    techTermEn: 'Heat Exchanger Retubing',
    descriptionAr:
      'سحب المواسير التالفة، تنظيف وفحص الألواح الحاملة (Tube Sheet)، تركيب وتمديد المواسير الجديدة (Expanding) وإجراء اختبار الكبس الهيدروليكي.',
    descriptionEn:
      'Extraction of damaged tubes, tube sheet cleaning and inspection, installation and precision expanding of new tubes, and hydrostatic pressure testing.',
    unitAr: 'مبادل / مقايسة',
    unitEn: 'Job',
    image: MARASI_ASSETS.heatExchanger,
    sortOrder: 3,
    notesAr: 'حسب عدد وقطر وخامة المواسير',
    notesEn: 'Quoted per tube count, OD, and alloy',
  },
  {
    id: 'eng-boiler-leak',
    mainCategoryId: 'engineering-services',
    nameAr: 'إصلاح تهريبات الغلايات',
    nameEn: 'Boiler Leak Repair',
    techTermEn: 'Boiler Leak Repair',
    descriptionAr:
      'تحديد مواضع التسريب والفحص الظاهري وغير الإتلافي، تنفيذ أعمال اللحام المتخصصة أو استبدال المواسير والوصلات واختبار الضغط التشغيلي للغلايات.',
    descriptionEn:
      'Leak detection and inspection, specialized welding or tube replacement, and operational hydro-pressure verification for industrial boilers.',
    unitAr: 'عملية / زيارة',
    unitEn: 'Job',
    image: TECHNICAL_SCHEMATICS.boiler,
    sortOrder: 4,
    notesAr: 'استجابة فنية لمعاينات الموقع',
    notesEn: 'On-site inspection scheduling available',
  },
  {
    id: 'eng-babbitt-bearing',
    mainCategoryId: 'engineering-services',
    nameAr: 'إعادة تأهيل وإصلاح كراسي التحميل',
    nameEn: 'Babbitt Bearing Rehabilitation',
    techTermEn: 'Babbitt journal and thrust bearing',
    descriptionAr:
      'إزالة السبيكة القديمة، إعادة صب معدن البابيت (White Metal)، الخراطة الدقيقة، الفحص بالموجات فوق الصوتية، وضبط الخلوصات الهندسية المطلوبة.',
    descriptionEn:
      'Old metal removal, centrifugal or static Babbitt recasting, precision CNC machining, bonding integrity checks, and clearance calibration.',
    unitAr: 'كرسي / عدد',
    unitEn: 'Unit',
    image: MARASI_ASSETS.babbittBearing,
    sortOrder: 5,
    notesAr: 'مطابقة قياسات العمود والتشغيل',
    notesEn: 'Precision matched to shaft tolerances',
  },
  {
    id: 'eng-submersible-pumps',
    mainCategoryId: 'engineering-services',
    nameAr: 'صيانة المضخات الغاطسة',
    nameEn: 'Submersible Pumps Maintenance',
    techTermEn: 'Submersible Pumps',
    descriptionAr:
      'فحص العزل الكهربائي والملفات، استبدال الموانع الميكانيكية (Mechanical Seals) ورومان البلي، مراجعة الكابلات الغاطسة واختبار الأداء.',
    descriptionEn:
      'Insulation resistance and stator checks, mechanical seal and bearing replacement, submersible cable inspection, and wet-end testing.',
    unitAr: 'مضخة / عدد',
    unitEn: 'Unit',
    image: TECHNICAL_SCHEMATICS.submersible,
    sortOrder: 6,
    notesAr: 'مضخات الصرف والمياه العميقة والصناعية',
    notesEn: 'Wastewater, dewatering, and process units',
  },
  {
    id: 'eng-vert-horiz-pumps',
    mainCategoryId: 'engineering-services',
    nameAr: 'صيانة المضخات الرأسية والأفقية',
    nameEn: 'Vertical & Horizontal Pumps Maintenance',
    techTermEn: 'Vertical & Horizontal Pumps',
    descriptionAr:
      'صيانة شاملة للمضخات الرأسية والأفقية متعددة المراحل، فحص الجلب والعمود والمحاذاة الليزرية، وضبط الاهتزازات ومعدلات التدفق.',
    descriptionEn:
      'Full overhaul for vertical turbine and horizontal multi-stage pumps, bushing and shaft inspection, laser alignment, and vibration tuning.',
    unitAr: 'مضخة / عملية',
    unitEn: 'Job',
    image: TECHNICAL_SCHEMATICS.verticalHorizontalPump,
    sortOrder: 7,
    notesAr: 'توريد وتركيب قطع الغيار حسب الطلب',
    notesEn: 'Spare parts supply available on request',
  },

  // القسم الرئيسي الثاني: التوريدات الصناعية وقطع الغيار (7 بنود)
  {
    id: 'sup-rust-remover',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'مزيل الصدأ',
    nameEn: 'Rust Remover',
    techTermEn: 'Industrial Rust Remover & Descaler',
    descriptionAr:
      'محاليل ومواد صناعية فعالة لإزالة الصدأ والأملاح والترسبات المعدنية من الأسطح الحديدية والوصلات والمبادلات دون الإضرار بالمعدن الأساسي.',
    descriptionEn:
      'Industrial-grade rust removers and descaling agents safe for carbon steel, fasteners, flanges, and heat exchange surfaces.',
    unitAr: 'لتر / جركن',
    unitEn: 'Liter / Drum',
    image: TECHNICAL_SCHEMATICS.rustRemover,
    sortOrder: 1,
    notesAr: 'يتوفر بعبوات وجراكن صناعية متنوعة',
    notesEn: 'Available in industrial canisters & drums',
  },
  {
    id: 'sup-abrasives',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'الصنفرة ومواد التجليخ',
    nameEn: 'Abrasives & Grinding Materials',
    techTermEn: 'Abrasives, Discs & Lapping Compounds',
    descriptionAr:
      'توريد أقراص القطع والتجليخ، رولات وأوراق الصنفرة، معاجين تجليخ البلوف، وفرش السلك الصناعية بمقاسات ودرجات خشونة متعددة.',
    descriptionEn:
      'Cutting and grinding discs, abrasive belts and sheets, valve lapping pastes, and industrial wire brushes in various grits and sizes.',
    unitAr: 'عدد / كرتونة',
    unitEn: 'Pcs / Box',
    image: TECHNICAL_SCHEMATICS.abrasives,
    sortOrder: 2,
    notesAr: 'تحديد الدرجة والمقاس في ملاحظات البند',
    notesEn: 'Specify grit grade and diameter in notes',
  },
  {
    id: 'sup-greases',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'الشحوم الصناعية',
    nameEn: 'Industrial Greases',
    techTermEn: 'Heavy-Duty & High-Temp Greases',
    descriptionAr:
      'شحوم صناعية عالية الأداء للسرعات العالية ودرجات الحرارة المرتفعة والأحمال الثقيلة لحماية رومان البلي وكراسي التحميل.',
    descriptionEn:
      'High-performance EP, lithium complex, and high-temperature synthetic greases engineered for heavy loads and rotating bearings.',
    unitAr: 'كجم / بستلة',
    unitEn: 'Kg / Pail',
    image: TECHNICAL_SCHEMATICS.grease,
    sortOrder: 3,
    notesAr: 'مطابقة للمواصفات الفنية المطلوبة',
    notesEn: 'Supplied per required NLGI grade',
  },
  {
    id: 'sup-oils',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'الزيوت الصناعية',
    nameEn: 'Industrial Oils',
    techTermEn: 'Hydraulic, Gear & Turbine Oils',
    descriptionAr:
      'توريد زيوت الهيدروليك والتروس والكمبروسرات والتربينات بدرجات لزوجة معتمدة تناسب خطوط الإنتاج والمحطات الصناعية.',
    descriptionEn:
      'Hydraulic, gear, compressor, and turbine industrial lubricants supplied in certified ISO VG viscosity grades.',
    unitAr: 'لتر / برميل',
    unitEn: 'Liter / Barrel',
    image: TECHNICAL_SCHEMATICS.oils,
    sortOrder: 4,
    notesAr: 'شهادات مواصفات فنية عند الطلب',
    notesEn: 'Technical datasheets available on request',
  },
  {
    id: 'sup-valve-parts',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'قطع غيار البلوف والصمامات',
    nameEn: 'Valve Spare Parts',
    techTermEn: 'Valve Stems, Seats, Packing & Gaskets',
    descriptionAr:
      'توريد كافة مستلزمات وقطع غيار البلوف من سيقان، قواعد، حشوات (Gland Packing)، جوانات حلزونية، ومجموعات إحكام عالية الضغط.',
    descriptionEn:
      'Comprehensive valve spares including stems, discs, seats, gland packing rings, spiral-wound gaskets, and actuator kits.',
    unitAr: 'طقم / عدد',
    unitEn: 'Set / Unit',
    image: MARASI_ASSETS.suppliesCategory,
    sortOrder: 5,
    notesAr: 'حسب المقاس وضغط التشغيل (PN / Class)',
    notesEn: 'Supplied by nominal size & pressure class',
  },
  {
    id: 'sup-pump-parts',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'قطع غيار الطلمبات والمضخات',
    nameEn: 'Pump Spare Parts',
    techTermEn: 'Mechanical Seals, Impellers, Bearings & Sleeves',
    descriptionAr:
      'توريد الميكانيكال سيل، الريش (Impellers)، الجلب، الأعمدة، رومان البلي، والحشوات الخاصة بمختلف الطرازات الصناعية.',
    descriptionEn:
      'Mechanical seals, impellers, shaft sleeves, wear rings, bearings, and coupling elements for industrial pump models.',
    unitAr: 'طقم / عدد',
    unitEn: 'Set / Unit',
    image: TECHNICAL_SCHEMATICS.pumpParts,
    sortOrder: 6,
    notesAr: 'يفضل إرفاق رقم الطراز أو المقاس',
    notesEn: 'Include pump model or dimensions in notes',
  },
  {
    id: 'sup-boiler-exchanger-parts',
    mainCategoryId: 'industrial-supplies',
    nameAr: 'مستلزمات المبادلات والغلايات',
    nameEn: 'Heat Exchanger & Boiler Supplies',
    techTermEn: 'Seamless Tubes, Gaskets & Boiler Fittings',
    descriptionAr:
      'توريد مواسير السيملس (Seamless Tubes)، الجوانات المقاومة للحرارة، سدادات المواسير، ومستلزمات الصيانة الدورية للمبادلات والغلايات.',
    descriptionEn:
      'Seamless alloy tubes, high-temperature gaskets, tube plugs, expansion tools, and routine maintenance consumables for boilers and exchangers.',
    unitAr: 'عدد / متر / طقم',
    unitEn: 'Pcs / Meter / Set',
    image: TECHNICAL_SCHEMATICS.boilerSupplies,
    sortOrder: 7,
    notesAr: 'مواصفات الخامة والأبعاد حسب المقايسة',
    notesEn: 'Material grade and dimensions per BOQ',
  },
];

export const HERO_HIGHLIGHTS_AR = [
  {
    title: 'صيانة ميكانيكية متخصصة',
    detail: 'بلوف، طلمبات، مبادلات حرارية، غلايات، وكراسي بابيت.',
  },
  {
    title: 'توريدات صناعية معتمدة',
    detail: 'زيوت وشحوم ومزيلات صدأ ومواد تجليخ وقطع غيار.',
  },
  {
    title: 'عروض أسعار رسمية',
    detail: 'توثيق فني ومالي واضح ومعتمد جاهز للتحميل والطباعة.',
  },
  {
    title: 'مرونة كاملة للبنود المخصصة',
    detail: 'أضف أي بند أو توصيف غير مدرج مباشرة لطلب التسعير.',
  },
];

export const HERO_HIGHLIGHTS_EN = [
  {
    title: 'Specialized Maintenance',
    detail: 'Valves, pumps, heat exchangers, boilers, and Babbitt bearings.',
  },
  {
    title: 'Industrial Supplies',
    detail: 'Oils, greases, rust removers, abrasives, and spare parts.',
  },
  {
    title: 'Official Quotations',
    detail: 'Clear, formal documentation ready for instant PDF download and print.',
  },
  {
    title: 'Custom RFQ Line Items',
    detail: 'Add any unlisted service or spare part directly to your request.',
  },
];

export const METHOD_PILLARS_AR = [
  {
    index: '01',
    title: 'معاينة وتوصيف دقيق قبل التنفيذ',
    description:
      'تحديد الاحتياج الفني الفعلي للبلوف أو الطلمبات أو المبادلات الحرارية مع توثيق القياسات والمواصفات بوضوح.',
  },
  {
    index: '02',
    title: 'تسعير رسمي وشفاف من الإدارة',
    description:
      'يصل طلبك مباشرة إلى لوحة الإدارة لمراجعته وتحديد الأسعار المعتمدة وإصدار عرض سعر رسمي بمقاس A4.',
  },
  {
    index: '03',
    title: 'التزام بالمواصفات ومواعيد التسليم',
    description:
      'توريد الخامات وقطع الغيار وتنفيذ أعمال الصيانة وفق معايير السلامة والجودة الصناعية المعتمدة.',
  },
];

export const METHOD_PILLARS_EN = [
  {
    index: '01',
    title: 'Accurate Technical Scoping',
    description:
      'Documenting actual specifications, dimensions, and tolerances for valves, pumps, boilers, and heat exchangers.',
  },
  {
    index: '02',
    title: 'Structured Official Quotations',
    description:
      'Every client RFQ is reviewed by management, priced per line item, and issued as a formal A4 PDF document.',
  },
  {
    index: '03',
    title: 'Consistent Execution & Delivery',
    description:
      'Industrial supplies and mechanical maintenance delivered reliably with strict adherence to safety standards.',
  },
];

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'welcome-marasi',
    titleAr: 'أهلاً بكم في منصة مراسي للخدمات الهندسية والتوريدات — اطلب عرض سعرك الرسمي الآن بسهولة',
    titleEn: 'Welcome to Marasi Engineering Services & Supplies — Request your official A4 quotation easily',
    bodyAr:
      'يمكنكم الآن استعراض جميع أقسام الصيانة الميكانيكية والتوريدات الصناعية أو إضافة أي بند مخصص، وإرسال طلب عرض السعر مباشرة إلى إدارة مراسي.',
    bodyEn:
      'Browse all mechanical maintenance services and industrial supplies or add custom items and send your RFQ directly to Marasi management.',
    category: 'news',
    publishedAt: '2026-12-30',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'offer-valves-pumps',
    titleAr: 'تجهيزات وعروض خاصة لعقود صيانة البلوف والطلمبات والمبادلات الحرارية للمصانع والمنشآت',
    titleEn: 'Special quotations available for factory valve, pump, and heat exchanger maintenance contracts',
    bodyAr:
      'تواصل معنا أو أضف بنود الصيانة المطلوبة إلى قائمة الطلب للحصول على عرض فني ومالي رسمي بأفضل جودة ومدة تنفيذ.',
    bodyEn:
      'Contact us or add your required maintenance services to your RFQ list to receive a formal technical and commercial quotation.',
    category: 'offer',
    publishedAt: '2026-12-30',
    active: true,
    sortOrder: 2,
  },
];
