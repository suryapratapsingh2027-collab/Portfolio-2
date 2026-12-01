import { useEffect, useState } from 'react';
import { assetUrl } from '../services/api';

const cache = new Map();

/** Average colour of an image as an rgba() string with the given alpha (used to tint skill bubbles). */
export default function useAverageColor(src, alpha = 0.08) {
  const url = assetUrl(src);
  const [color, setColor] = useState(cache.get(url) || '');
  useEffect(() => {
    if (!url || cache.has(url)) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 16;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, 16, 16);
        const d = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 40) continue; // ignore transparent pixels
          if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) continue; // ignore white background
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n += 1;
        }
        const v = n ? `rgba(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)},${alpha})` : '';
        cache.set(url, v);
        setColor(v);
      } catch {
        cache.set(url, '');
      }
    };
    img.src = url;
  }, [url, alpha]);
  return color;
}
