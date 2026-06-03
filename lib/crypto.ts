const PBKDF2_ITERATIONS = 100000;

export async function deriveKey(password: string, salt: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encrypt(plaintext: string, key: CryptoKey): Promise<string> {
  const encoder = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  );
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  return btoa(Array.from(combined, c => String.fromCharCode(c)).join(''));
}

export async function decrypt(ciphertext: string, key: CryptoKey): Promise<string> {
  const bytes = atob(ciphertext);
  const combined = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    combined[i] = bytes.charCodeAt(i);
  }
  const iv = combined.slice(0, 12);
  const encrypted = combined.slice(12);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encrypted
  );
  return new TextDecoder().decode(decrypted);
}

export function generatePassword(length = 20): string {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const all = upper + lower + numbers + symbols;

  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);

  let pwd = '';
  pwd += upper[arr[0] % upper.length];
  pwd += lower[arr[1] % lower.length];
  pwd += numbers[arr[2] % numbers.length];
  pwd += symbols[arr[3] % symbols.length];
  for (let i = 4; i < length; i++) {
    pwd += all[arr[i] % all.length];
  }

  // Shuffle using Fisher-Yates with random values
  const shuffleArr = new Uint8Array(length);
  crypto.getRandomValues(shuffleArr);
  const chars = pwd.split('');
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuffleArr[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
