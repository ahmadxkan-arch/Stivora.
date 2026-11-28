import { Link } from 'react-router-dom';
import { BadgeCheck, Headphones, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { FlowingDivider } from '../components/FlowingDivider';

export function AboutPage() {
  return (
    <div className="container section-block" style={{ maxWidth: '880px' }}>
      <span className="badge badge-ai" style={{ marginBottom: '10px' }}>
        About {BRAND_CONFIG.name}
      </span>
      <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.4rem)', marginBottom: '10px' }}>
        {BRAND_CONFIG.tagline}
      </h1>
      <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
        Stivora is an AI Story Search &amp; Multi-Voice Audio Story Platform built for kids,
        teenagers, and adults—combining authentic classic tales with custom, age-appropriate AI
        storytelling across Urdu, English, Hindi, Arabic, and Punjabi.
      </p>

      <FlowingDivider />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginTop: '24px',
        }}
      >
        <div className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <BadgeCheck size={24} style={{ color: 'var(--color-royal-blue)' }} />
          <h2 style={{ fontSize: '1.1rem' }}>Verified Story Integrity</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Historical, religious, public-domain, and classic fables are preserved faithfully with
            source credits—never altered or locked behind editing.
          </p>
        </div>

        <div className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Sparkles size={24} style={{ color: 'var(--color-royal-purple)' }} />
          <h2 style={{ fontSize: '1.1rem' }}>AI Original &amp; Personalized</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Turn any spark or character name into an original story or become the hero yourself,
            with full editing and version history.
          </p>
        </div>

        <div className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Headphones size={24} style={{ color: 'var(--color-vibrant-pink)' }} />
          <h2 style={{ fontSize: '1.1rem' }}>Natural Multi-Character Voices</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Separate narrator and character voices calibrated by age, personality, emotion, and
            natural pauses—with real-time paragraph highlighting.
          </p>
        </div>

        <div className="card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <ShieldCheck size={24} style={{ color: 'var(--color-success)' }} />
          <h2 style={{ fontSize: '1.1rem' }}>Safety First</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Age-group guardrails (3–6, 7–12, 13–17, 18+), automated content moderation, blocked-word
            filtering, and one-tap reporting keep every listen family-friendly.
          </p>
        </div>
      </div>

      <div className="soft-panel" style={{ padding: '20px', marginTop: '28px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserCheck size={20} style={{ color: 'var(--color-royal-purple)' }} />
          <span style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
            Ready to hear your own story come alive?
          </span>
        </div>
        <Link to="/create" className="btn btn-primary btn-sm">
          Create My Story
        </Link>
      </div>
    </div>
  );
}
