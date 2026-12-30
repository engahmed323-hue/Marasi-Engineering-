/**
 * Reads an image file and resizes it cleanly so it fits comfortably inside localStorage.
 */
export function readImageFileAsDataUrl(file: File, maxDimension = 1000, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Invalid image file type'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty file data'));
        return;
      }

      // Keep small PNG logos/SVGs untouched to preserve transparency
      if (file.size <= 120 * 1024 || file.type === 'image/svg+xml') {
        resolve(rawUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an uploaded base64 image so it fits cleanly inside a Firestore document field.
 * Non-data URLs (like './icon.jpg' or 'https://...') are returned unchanged.
 */
export function compressDataUrlForCloud(
  src: string,
  maxDimension = 640,
  maxChars = 150_000
): Promise<string> {
  if (!src || !src.startsWith('data:image/') || src.startsWith('data:image/svg+xml')) {
    return Promise.resolve(src && src.length <= maxChars ? src : '');
  }
  if (src.length <= maxChars) {
    return Promise.resolve(src);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve('');
    img.onload = () => {
      const qualities = [0.78, 0.65, 0.52, 0.4];
      const dimensions = [maxDimension, Math.round(maxDimension * 0.75), Math.round(maxDimension * 0.55)];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve('');
        return;
      }

      for (const dim of dimensions) {
        const scale = Math.min(1, dim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        canvas.width = width;
        canvas.height = height;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        for (const q of qualities) {
          const out = canvas.toDataURL('image/jpeg', q);
          if (out.length <= maxChars) {
            resolve(out);
            return;
          }
        }
      }
      resolve('');
    };
    img.src = src;
  });
}
