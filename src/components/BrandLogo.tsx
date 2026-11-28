import { Link } from 'react-router-dom';
import { BRAND_CONFIG } from '../config/brand';

interface BrandLogoProps {
  compact?: boolean;
}

/**
 * Replaceable Brand Logo Slot.
 * Currently renders the clean text placeholder "Stivora" as requested.
 * To swap in a final logo asset, update BRAND_CONFIG.logoAssetPath in src/config/brand.ts.
 */
export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Link to="/" className="brand-logo-link" aria-label={`${BRAND_CONFIG.name} Home`}>
      {BRAND_CONFIG.logoAssetPath ? (
        <span className="brand-logo-wrap">
          <img
            src={BRAND_CONFIG.logoAssetPath}
            alt={`${BRAND_CONFIG.name} logo`}
            className="brand-logo-img"
          />
          <span className="brand-wordmark">{BRAND_CONFIG.name}</span>
        </span>
      ) : (
        <span className="brand-logo-placeholder">
          {BRAND_CONFIG.name}
        </span>
      )}
      {!compact && (
        <span
          style={{
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}
          className="brand-tagline-desktop"
        >
          {BRAND_CONFIG.tagline}
        </span>
      )}
    </Link>
  );
}
