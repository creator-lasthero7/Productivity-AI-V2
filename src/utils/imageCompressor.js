/**
 * Downscale and compress an uploaded image file into a compact JPEG Data URL.
 * Prevents localStorage QuotaExceededError when uploading profile photos.
 */
export function compressImage(file, maxWidth = 200, maxHeight = 200, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Invalid image file'));
    }
    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = (err) => reject(err);
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Safely set localStorage items with error handling for QuotaExceededError.
 */
export function safeSetItem(key, value) {
  try {
    if (typeof window === 'undefined') return;
    const strVal = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, strVal);
  } catch (err) {
    console.warn(`[safeSetItem] Storage limit reached for '${key}':`, err);
    try {
      if (typeof value === 'object' && value !== null && value.avatar) {
        const fallback = { ...value, avatar: null };
        localStorage.setItem(key, JSON.stringify(fallback));
      }
    } catch (innerErr) {
      console.error(`[safeSetItem] Fallback storage failed for '${key}':`, innerErr);
    }
  }
}
