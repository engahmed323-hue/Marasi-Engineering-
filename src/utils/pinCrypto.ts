export interface AdminPinConfig {
  pinHash: string;
  pinSalt: string;
  iterations: number;
}

export const DEFAULT_PIN_ITERATIONS = 100_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().toLowerCase();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function isValidPinConfig(raw: unknown): raw is AdminPinConfig {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Record<string, unknown>;
  return (
    typeof candidate.pinHash === 'string' &&
    /^[a-f0-9]{64}$/.test(candidate.pinHash) &&
    typeof candidate.pinSalt === 'string' &&
    /^[a-f0-9]{32}$/.test(candidate.pinSalt) &&
    typeof candidate.iterations === 'number' &&
    Number.isInteger(candidate.iterations) &&
    candidate.iterations >= 10_000 &&
    candidate.iterations <= 300_000
  );
}

async function derivePbkdf2Hex(pin: string, saltHex: string, iterations: number): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(pin.trim()),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function createAdminPinConfig(
  pin: string,
  iterations = DEFAULT_PIN_ITERATIONS
): Promise<AdminPinConfig> {
  const saltBytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(saltBytes);
  const pinSalt = bytesToHex(saltBytes);
  const pinHash = await derivePbkdf2Hex(pin, pinSalt, iterations);
  return { pinHash, pinSalt, iterations };
}

export async function verifyPinAgainstConfig(
  input: string,
  config: AdminPinConfig
): Promise<boolean> {
  const trimmed = input.trim();
  if (!trimmed || !isValidPinConfig(config)) return false;
  try {
    const derived = await derivePbkdf2Hex(trimmed, config.pinSalt, config.iterations);
    return constantTimeEqualHex(derived, config.pinHash);
  } catch {
    return false;
  }
}
