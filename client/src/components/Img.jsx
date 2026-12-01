import { useState } from 'react';
import { assetUrl } from '../services/api';

/** Lazy image that resolves /uploads paths and shows a soft placeholder until loaded or on error. */
export default function Img({ src, alt = '', className = '', eager = false, ...rest }) {
  const [state, setState] = useState('loading');
  const url = assetUrl(src);
  if (!url || state === 'error') {
    return <div role="img" aria-label={alt} className={`${className} bg-gradient-to-br from-violet-100 to-violet-200 dark:from-grey-800 dark:to-violet-900/30`} />;
  }
  return (
    <img
      src={url}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setState('done')}
      onError={() => setState('error')}
      className={`${className} transition-opacity duration-500 ${state === 'done' ? 'opacity-100' : 'opacity-0'}`}
      {...rest}
    />
  );
}
