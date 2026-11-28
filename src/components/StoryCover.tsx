import { BookOpen, Compass, Feather, Moon, Sparkles, Star } from 'lucide-react';
import type { StoryCoverTheme } from '../types/story';

interface StoryCoverProps {
  cover: StoryCoverTheme;
  title: string;
  size?: 'sm' | 'md' | 'lg';
}

const PALETTE_STYLES: Record<
  StoryCoverTheme['palette'],
  { bg: string; iconColor: string }
> = {
  royal: {
    bg: 'linear-gradient(135deg, var(--color-royal-blue), var(--color-royal-purple))',
    iconColor: 'var(--color-golden-yellow)',
  },
  sunset: {
    bg: 'linear-gradient(135deg, var(--color-royal-purple), var(--color-vibrant-pink))',
    iconColor: 'var(--color-golden-yellow)',
  },
  emerald: {
    bg: 'linear-gradient(135deg, var(--color-royal-blue), var(--color-success))',
    iconColor: 'var(--text-on-brand)',
  },
  rose: {
    bg: 'linear-gradient(135deg, var(--color-vibrant-pink), var(--color-royal-purple))',
    iconColor: 'var(--color-golden-yellow)',
  },
  indigo: {
    bg: 'linear-gradient(135deg, var(--color-deep-indigo), var(--color-royal-blue))',
    iconColor: 'var(--color-golden-yellow)',
  },
  gold: {
    bg: 'linear-gradient(135deg, var(--color-deep-indigo), var(--color-royal-purple))',
    iconColor: 'var(--color-golden-yellow)',
  },
};

export function StoryCover({ cover, title, size = 'md' }: StoryCoverProps) {
  const palette = PALETTE_STYLES[cover.palette] || PALETTE_STYLES.royal;

  if (cover.imageUrl) {
    return (
      <img
        src={cover.imageUrl}
        alt={title}
        style={{
          width: '100%',
          height: size === 'sm' ? '72px' : size === 'lg' ? '220px' : '150px',
          objectFit: 'cover',
          borderRadius: 'var(--radius-md)',
        }}
      />
    );
  }

  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 48 : 34;

  const renderIcon = () => {
    switch (cover.motif) {
      case 'feather':
        return <Feather size={iconSize} style={{ color: palette.iconColor }} />;
      case 'moon':
        return <Moon size={iconSize} style={{ color: palette.iconColor }} />;
      case 'compass':
        return <Compass size={iconSize} style={{ color: palette.iconColor }} />;
      case 'book':
        return <BookOpen size={iconSize} style={{ color: palette.iconColor }} />;
      case 'spark':
        return <Sparkles size={iconSize} style={{ color: palette.iconColor }} />;
      case 'star':
      default:
        return <Star size={iconSize} style={{ color: palette.iconColor }} />;
    }
  };

  return (
    <div
      aria-hidden="true"
      style={{
        width: size === 'sm' ? '72px' : '100%',
        height: size === 'sm' ? '72px' : size === 'lg' ? '200px' : '140px',
        flexShrink: 0,
        borderRadius: 'var(--radius-md)',
        background: palette.bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.18), transparent 55%)',
        }}
      />
      {renderIcon()}
    </div>
  );
}
