/**
 * @file NoIndexMeta.jsx
 * Injects <meta name="robots" content="noindex, nofollow"> to prevent search engines
 * from indexing internal login and dashboard routes.
 */

import { useEffect } from 'react';

export const NoIndexMeta = () => {
  useEffect(() => {
    let metaTag = document.querySelector('meta[name="robots"][data-srh-internal="true"]');
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.name = 'robots';
      metaTag.content = 'noindex, nofollow';
      metaTag.setAttribute('data-srh-internal', 'true');
      document.head.appendChild(metaTag);
    }

    return () => {
      // Remove noindex meta when navigating away from internal dashboard
      const existing = document.querySelector('meta[name="robots"][data-srh-internal="true"]');
      if (existing) {
        existing.remove();
      }
    };
  }, []);

  return null;
};

export default NoIndexMeta;
