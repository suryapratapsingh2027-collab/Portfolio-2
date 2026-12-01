import { useEffect } from 'react';
import { assetUrl } from '../services/api';

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Applies SEO settings from the admin panel to the document head. */
export default function useDocumentHead(settings, profile) {
  useEffect(() => {
    if (!settings) return;
    const title = settings.siteTitle || profile?.fullName || 'Portfolio';
    document.title = title;
    setMeta('name', 'description', settings.metaDescription);
    setMeta('name', 'keywords', (settings.metaKeywords || []).join(', '));
    setMeta('name', 'author', profile?.fullName);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', settings.metaDescription);
    setMeta('property', 'og:url', settings.siteUrl || window.location.origin);
    setMeta('property', 'og:image', assetUrl(settings.ogImage));
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', settings.metaDescription);
    setMeta('name', 'twitter:image', assetUrl(settings.ogImage));
    if (settings.favicon) {
      let link = document.head.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = assetUrl(settings.favicon);
    }
  }, [settings, profile]);
}
