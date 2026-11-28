import { useId } from 'react';

interface FlowingDividerProps {
  variant?: 'hero' | 'section';
}

/**
 * Subtle flowing gradient pen-stroke line ending in a golden star,
 * using CSS design tokens rather than hardcoded hex colors.
 */
export function FlowingDivider({ variant = 'section' }: FlowingDividerProps) {
  const gradId = useId();
  const maxWidth = variant === 'hero' ? 360 : 280;

  return (
    <div className="flowing-divider" aria-hidden="true">
      <svg
        viewBox="0 0 360 32"
        style={{
          width: '100%',
          maxWidth: `${maxWidth}px`,
          height: '28px',
          marginInline: 'auto',
        }}
        fill="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="var(--color-royal-blue)" stopOpacity="0.15" />
            <stop offset="45%" stopColor="var(--color-royal-purple)" stopOpacity="0.85" />
            <stop offset="85%" stopColor="var(--color-vibrant-pink)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--color-golden-yellow)" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M8 20 C 80 4, 140 28, 220 14 C 268 6, 302 18, 330 14"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M342 6 L344.8 11.8 L351 12.6 L346.4 17 L347.6 23.2 L342 20.1 L336.4 23.2 L337.6 17 L333 12.6 L339.2 11.8 Z"
          fill="var(--color-golden-yellow)"
        />
      </svg>
    </div>
  );
}
