/**
 * Central replaceable Brand & Logo configuration.
 * To add your final Stivora logo later, set `logoAssetPath` (e.g. '/logo.svg')
 * or edit `src/components/BrandLogo.tsx` directly.
 */
export const BRAND_CONFIG = {
  name: 'Stivora',
  tagline: 'Where Stories Come Alive.',
  logoAssetPath: '/stivora-logo.jpg' as string | null,
  faviconPath: '/stivora-logo.jpg',
  supportEmail: 'hello@stivora.app',
  safetyEmail: 'safety@stivora.app',
} as const;
