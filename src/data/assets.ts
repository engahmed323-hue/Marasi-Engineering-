import marasiLogoImg from '../assets/images/marasi_logo_icon_1798566563204.jpg';
import heroIndustrialImg from '../assets/images/hero_industrial_watermark_1798566563331.jpg';
import engServicesImg from '../assets/images/cat_engineering_services_1798566564275.jpg';
import suppliesImg from '../assets/images/cat_industrial_supplies_1798566564179.jpg';
import heatExchangerImg from '../assets/images/service_heat_exchanger_1798566563657.jpg';
import babbittBearingImg from '../assets/images/service_babbitt_bearing_1798566564904.jpg';

export const MARASI_ASSETS = {
  logo: marasiLogoImg,
  heroWatermark: heroIndustrialImg,
  engineeringCategory: engServicesImg,
  suppliesCategory: suppliesImg,
  heatExchanger: heatExchangerImg,
  babbittBearing: babbittBearingImg,
};

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function makeBlueprintDataUri(code: string, subtitle: string, drawing: string): string {
  const safeCode = escapeXml(code);
  const safeSubtitle = escapeXml(subtitle);
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
      <rect width="640" height="480" fill="#F2F2EE"/>
      <g stroke="#E2E2DC" stroke-width="1">
        <line x1="0" y1="80" x2="640" y2="80"/>
        <line x1="0" y1="160" x2="640" y2="160"/>
        <line x1="0" y1="240" x2="640" y2="240"/>
        <line x1="0" y1="320" x2="640" y2="320"/>
        <line x1="0" y1="400" x2="640" y2="400"/>
        <line x1="80" y1="0" x2="80" y2="480"/>
        <line x1="160" y1="0" x2="160" y2="480"/>
        <line x1="240" y1="0" x2="240" y2="480"/>
        <line x1="320" y1="0" x2="320" y2="480"/>
        <line x1="400" y1="0" x2="400" y2="480"/>
        <line x1="480" y1="0" x2="480" y2="480"/>
        <line x1="560" y1="0" x2="560" y2="480"/>
      </g>
      <rect x="28" y="28" width="584" height="424" fill="none" stroke="#141413" stroke-opacity="0.14" stroke-width="1.5"/>
      <g transform="translate(320, 218)" stroke="#141413" fill="none" stroke-linecap="round" stroke-linejoin="round">
        ${drawing}
      </g>
      <line x1="60" y1="398" x2="580" y2="398" stroke="#141413" stroke-opacity="0.18" stroke-width="1"/>
      <text x="64" y="424" fill="#2F4838" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" letter-spacing="1.5">${safeCode}</text>
      <text x="576" y="424" fill="#5F5F59" font-family="Plus Jakarta Sans, sans-serif" font-size="13" text-anchor="end">${safeSubtitle}</text>
    </svg>
  `.trim());
}

export const TECHNICAL_SCHEMATICS = {
  valves: makeBlueprintDataUri(
    'ENG · 01',
    'Gate · Butterfly · Ball Valves',
    `
      <circle cx="0" cy="0" r="64" stroke-width="2.5" stroke="#2F4838" fill="#FFFFFF" fill-opacity="0.7"/>
      <circle cx="0" cy="0" r="46" stroke-width="1.5" stroke-dasharray="6 5" stroke-opacity="0.5"/>
      <path d="M-125 -42 V42 M125 -42 V42" stroke-width="4"/>
      <path d="M-125 0 H-64 M64 0 H125" stroke-width="3.5"/>
      <path d="M-42 -28 L0 0 L-42 28 Z M42 -28 L0 0 L42 28 Z" fill="#2F4838" fill-opacity="0.18" stroke="#2F4838" stroke-width="2.2"/>
      <path d="M0 -64 V-118 M-56 -118 H56" stroke-width="4"/>
      <path d="M-16 -104 H16" stroke-width="2.5" stroke="#2F4838"/>
      <rect x="-14" y="-82" width="28" height="18" fill="#FFFFFF" stroke-width="2"/>
    `
  ),
  pumps: makeBlueprintDataUri(
    'ENG · 02',
    'Centrifugal & Multi-Stage Pumps',
    `
      <circle cx="-12" cy="8" r="76" stroke-width="2.8" fill="#FFFFFF" fill-opacity="0.75"/>
      <circle cx="-12" cy="8" r="52" stroke-width="1.8" stroke="#2F4838" fill="#2F4838" fill-opacity="0.1"/>
      <path d="M-12 8 Q2 -28 34 -16 M-12 8 Q24 22 12 52 M-12 8 Q-44 38 -52 10 M-12 8 Q-28 -36 -4 -44" stroke="#2F4838" stroke-width="2.2"/>
      <circle cx="-12" cy="8" r="14" fill="#FFFFFF" stroke-width="2.5"/>
      <path d="M-12 -68 H92 V-96 H-12" stroke-width="3"/>
      <path d="M92 -96 V-68 M104 -102 V-62" stroke-width="3.5"/>
      <path d="M-128 8 H-88 M-136 -18 V34" stroke-width="3.5"/>
      <path d="M-76 88 H56 L72 108 H-92 Z" fill="#141413" fill-opacity="0.08" stroke-width="2"/>
    `
  ),
  boiler: makeBlueprintDataUri(
    'ENG · 04',
    'Boiler Leak Repair & Hydro-Test',
    `
      <rect x="-112" y="-76" width="224" height="148" rx="44" stroke-width="3" fill="#FFFFFF" fill-opacity="0.75"/>
      <rect x="-86" y="-48" width="172" height="92" rx="22" stroke-width="1.8" stroke="#2F4838" fill="#2F4838" fill-opacity="0.08"/>
      <line x1="-68" y1="-22" x2="68" y2="-22" stroke-width="3" stroke="#2F4838"/>
      <line x1="-68" y1="0" x2="68" y2="0" stroke-width="3" stroke="#2F4838"/>
      <line x1="-68" y1="22" x2="68" y2="22" stroke-width="3" stroke="#2F4838"/>
      <path d="M-58 -76 V-112 H-24 V-76 M38 -76 V-108" stroke-width="3"/>
      <circle cx="38" cy="-120" r="14" fill="#FFFFFF" stroke-width="2"/>
      <path d="M38 -120 L46 -127" stroke="#2F4838" stroke-width="2"/>
      <path d="M-76 72 V102 M76 72 V102 M-104 102 H104" stroke-width="3"/>
    `
  ),
  submersible: makeBlueprintDataUri(
    'ENG · 06',
    'Submersible Pumps Maintenance',
    `
      <rect x="-46" y="-114" width="92" height="222" rx="18" stroke-width="3" fill="#FFFFFF" fill-opacity="0.75"/>
      <line x1="-46" y1="-44" x2="46" y2="-44" stroke-width="2"/>
      <line x1="-46" y1="36" x2="46" y2="36" stroke-width="2"/>
      <rect x="-32" y="-30" width="64" height="52" rx="4" stroke="#2F4838" stroke-width="2" fill="#2F4838" fill-opacity="0.1"/>
      <line x1="-32" y1="-12" x2="32" y2="-12" stroke="#2F4838" stroke-width="1.5"/>
      <line x1="-32" y1="4" x2="32" y2="4" stroke="#2F4838" stroke-width="1.5"/>
      <path d="M-24 58 H24 M-24 72 H24 M-24 86 H24" stroke-width="2.5"/>
      <path d="M0 -114 V-142 H62" stroke-width="3.5" stroke="#2F4838"/>
      <path d="M-128 -28 Q-96 -42 -64 -28 T0 -28" stroke="#2F4838" stroke-opacity="0.35" stroke-width="1.8" stroke-dasharray="5 5"/>
      <path d="M64 -28 Q96 -42 128 -28" stroke="#2F4838" stroke-opacity="0.35" stroke-width="1.8" stroke-dasharray="5 5"/>
    `
  ),
  verticalHorizontalPump: makeBlueprintDataUri(
    'ENG · 07',
    'Vertical & Horizontal Pumps',
    `
      <line x1="-150" y1="88" x2="150" y2="88" stroke-width="2.5" stroke-opacity="0.4"/>
      <g transform="translate(-76, 0)">
        <rect x="-26" y="-102" width="52" height="56" rx="6" fill="#FFFFFF" stroke-width="2.5"/>
        <line x1="0" y1="-46" x2="0" y2="48" stroke="#2F4838" stroke-width="3.5"/>
        <rect x="-34" y="48" width="68" height="38" rx="4" fill="#2F4838" fill-opacity="0.14" stroke="#2F4838" stroke-width="2.5"/>
        <path d="M34 66 H66" stroke-width="3"/>
      </g>
      <g transform="translate(68, 42)">
        <rect x="-46" y="-22" width="62" height="48" rx="6" fill="#FFFFFF" stroke-width="2.5"/>
        <line x1="16" y1="2" x2="48" y2="2" stroke="#2F4838" stroke-width="3.5"/>
        <circle cx="62" cy="2" r="24" fill="#2F4838" fill-opacity="0.14" stroke="#2F4838" stroke-width="2.5"/>
        <path d="M62 -22 V-52" stroke-width="3"/>
        <rect x="-56" y="26" width="140" height="18" fill="#141413" fill-opacity="0.08" stroke-width="2"/>
      </g>
    `
  ),
  rustRemover: makeBlueprintDataUri(
    'SUP · 01',
    'Industrial Rust Remover',
    `
      <rect x="-58" y="-76" width="116" height="172" rx="14" stroke-width="3" fill="#FFFFFF" fill-opacity="0.8"/>
      <path d="M-24 -76 V-104 H24 V-76" stroke-width="3"/>
      <rect x="-38" y="-24" width="76" height="82" rx="4" stroke="#2F4838" stroke-width="2" fill="#2F4838" fill-opacity="0.1"/>
      <path d="M0 -8 C-14 14 -20 26 -20 34 A20 20 0 0 0 20 34 C20 26 14 14 0 -8 Z" fill="#2F4838" fill-opacity="0.35" stroke="#2F4838" stroke-width="2"/>
      <path d="M-58 -52 H58" stroke-width="1.5" stroke-opacity="0.4"/>
    `
  ),
  abrasives: makeBlueprintDataUri(
    'SUP · 02',
    'Abrasives & Grinding Materials',
    `
      <circle cx="-18" cy="-8" r="88" stroke-width="3" fill="#FFFFFF" fill-opacity="0.8"/>
      <circle cx="-18" cy="-8" r="68" stroke-width="1.5" stroke-dasharray="6 5" stroke="#2F4838"/>
      <circle cx="-18" cy="-8" r="24" stroke-width="2.5" fill="#2F4838" fill-opacity="0.16" stroke="#2F4838"/>
      <circle cx="-18" cy="-8" r="10" fill="#F2F2EE" stroke-width="2"/>
      <circle cx="88" cy="48" r="46" stroke-width="2.5" fill="#FFFFFF" fill-opacity="0.85"/>
      <circle cx="88" cy="48" r="14" stroke-width="2" fill="#2F4838" fill-opacity="0.14" stroke="#2F4838"/>
    `
  ),
  grease: makeBlueprintDataUri(
    'SUP · 03',
    'Industrial Greases',
    `
      <ellipse cx="0" cy="-64" rx="74" ry="22" stroke-width="2.8" fill="#FFFFFF" fill-opacity="0.8"/>
      <path d="M-74 -64 V72 A74 22 0 0 0 74 72 V-64" stroke-width="2.8" fill="#FFFFFF" fill-opacity="0.55"/>
      <path d="M-74 -14 A74 22 0 0 0 74 -14" stroke="#2F4838" stroke-width="2"/>
      <path d="M-74 30 A74 22 0 0 0 74 30" stroke="#2F4838" stroke-width="2" stroke-opacity="0.5"/>
      <path d="M-40 -64 C-40 -52 -16 -48 0 -48 C16 -48 40 -52 40 -64" stroke="#2F4838" stroke-width="1.8"/>
    `
  ),
  oils: makeBlueprintDataUri(
    'SUP · 04',
    'Industrial Lubricants & Oils',
    `
      <rect x="-86" y="-82" width="122" height="176" rx="8" stroke-width="2.8" fill="#FFFFFF" fill-opacity="0.8"/>
      <line x1="-86" y1="-26" x2="36" y2="-26" stroke="#2F4838" stroke-width="2"/>
      <line x1="-86" y1="36" x2="36" y2="36" stroke="#2F4838" stroke-width="2"/>
      <rect x="-66" y="-98" width="22" height="16" stroke-width="2.5"/>
      <rect x="-2" y="-98" width="22" height="16" stroke-width="2.5"/>
      <path d="M78 -16 C58 14 48 34 48 48 A30 30 0 0 0 108 48 C108 34 98 14 78 -16 Z" fill="#2F4838" fill-opacity="0.22" stroke="#2F4838" stroke-width="2.5"/>
    `
  ),
  valveParts: makeBlueprintDataUri(
    'SUP · 05',
    'Valve Spare Parts & Seals',
    `
      <circle cx="-54" cy="-16" r="56" stroke-width="2.8" fill="#FFFFFF" fill-opacity="0.8"/>
      <circle cx="-54" cy="-16" r="24" stroke-width="2" fill="#F2F2EE" stroke="#2F4838"/>
      <circle cx="-54" cy="-56" r="5" fill="#141413"/>
      <circle cx="-54" cy="24" r="5" fill="#141413"/>
      <circle cx="-94" cy="-16" r="5" fill="#141413"/>
      <circle cx="-14" cy="-16" r="5" fill="#141413"/>
      <rect x="28" y="-76" width="18" height="148" rx="4" fill="#FFFFFF" stroke-width="2.5"/>
      <path d="M28 -44 H46 M28 -30 H46 M28 -16 H46" stroke="#2F4838" stroke-width="1.8"/>
      <polygon points="94,-38 122,-22 122,12 94,28 66,12 66,-22" fill="#2F4838" fill-opacity="0.14" stroke="#2F4838" stroke-width="2.2"/>
      <circle cx="94" cy="-5" r="10" fill="#FFFFFF" stroke-width="2"/>
    `
  ),
  pumpParts: makeBlueprintDataUri(
    'SUP · 06',
    'Pump Impellers & Mechanical Seals',
    `
      <circle cx="-38" cy="4" r="72" stroke-width="2.6" fill="#FFFFFF" fill-opacity="0.8"/>
      <circle cx="-38" cy="4" r="20" stroke-width="2.2" fill="#F2F2EE" stroke="#2F4838"/>
      <path d="M-38 -16 Q-2 -56 26 -30 M-20 12 Q18 46 -12 72 M-54 14 Q-92 52 -106 16 M-54 -10 Q-76 -62 -36 -66" stroke="#2F4838" stroke-width="2.4"/>
      <circle cx="78" cy="-32" r="28" stroke-width="2.6" fill="#2F4838" fill-opacity="0.1" stroke="#2F4838"/>
      <circle cx="78" cy="-32" r="14" fill="#F2F2EE" stroke-width="2"/>
      <rect x="52" y="28" width="52" height="28" rx="4" fill="#FFFFFF" stroke-width="2.4"/>
    `
  ),
  boilerSupplies: makeBlueprintDataUri(
    'SUP · 07',
    'Heat Exchanger & Boiler Supplies',
    `
      <rect x="-112" y="-58" width="224" height="116" rx="10" stroke-width="2.6" fill="#FFFFFF" fill-opacity="0.8"/>
      <circle cx="-64" cy="-22" r="16" stroke="#2F4838" stroke-width="2.2" fill="#2F4838" fill-opacity="0.12"/>
      <circle cx="0" cy="-22" r="16" stroke="#2F4838" stroke-width="2.2" fill="#2F4838" fill-opacity="0.12"/>
      <circle cx="64" cy="-22" r="16" stroke="#2F4838" stroke-width="2.2" fill="#2F4838" fill-opacity="0.12"/>
      <circle cx="-32" cy="22" r="16" stroke="#2F4838" stroke-width="2.2" fill="#2F4838" fill-opacity="0.12"/>
      <circle cx="32" cy="22" r="16" stroke="#2F4838" stroke-width="2.2" fill="#2F4838" fill-opacity="0.12"/>
      <path d="M-112 86 H112 M-112 78 V94 M112 78 V94" stroke-width="2"/>
    `
  ),
};
