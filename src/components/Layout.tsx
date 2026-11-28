import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bookmark,
  Compass,
  Home,
  Moon,
  PlusCircle,
  Search,
  Sun,
} from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { useStivora } from '../context/StivoraContext';
import { BrandLogo } from './BrandLogo';
import { SearchBar } from './SearchBar';

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme, toast } = useStivora();

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <BrandLogo compact />

          <div className="header-search-wrap">
            <SearchBar compact placeholder="Search stories, characters, languages..." />
          </div>

          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Explore
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Search
            </NavLink>
            <NavLink to="/library" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              My Library
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              About
            </NavLink>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <Link to="/create" className="btn btn-primary btn-sm header-create-cta">
              <PlusCircle size={16} />
              Create Story
            </Link>
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '24px',
              marginBottom: '24px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <BrandLogo />
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '300px' }}>
                AI Story Search &amp; Multi-Voice Audio Platform supporting Urdu, English, Hindi,
                Arabic, and Punjabi.
              </p>
            </div>

            <div>
              <h3 style={{ fontSize: '0.92rem', marginBottom: '10px' }}>Discover</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem' }}>
                <Link to="/">Home</Link>
                <Link to="/explore">Explore Categories</Link>
                <Link to="/search">Search Stories</Link>
                <Link to="/create">Create Custom Story</Link>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '0.92rem', marginBottom: '10px' }}>Your Space</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem' }}>
                <Link to="/library">My Library &amp; History</Link>
                <Link to="/about">About Stivora</Link>
                <Link to="/contact">Contact &amp; Support</Link>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: '16px',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '10px',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>© {new Date().getFullYear()} {BRAND_CONFIG.name}. {BRAND_CONFIG.tagline}</span>
            <span>Built with Verified Story Integrity &amp; Age-Safe AI Controls</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile bottom navigation">
        <NavLink to="/" end className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Home size={19} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Search size={19} />
          <span>Search</span>
        </NavLink>
        <NavLink to="/create" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <span className="mobile-nav-create-pill" aria-hidden="true">
            <PlusCircle size={18} />
          </span>
          <span>Create</span>
        </NavLink>
        <NavLink to="/library" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Bookmark size={19} />
          <span>Library</span>
        </NavLink>
        <NavLink to="/explore" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Compass size={19} />
          <span>Explore</span>
        </NavLink>
      </nav>

      {/* Accessible Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: '84px',
            right: '16px',
            zIndex: 60,
            padding: '12px 18px',
            borderRadius: 'var(--radius-pill)',
            background:
              toast.tone === 'error'
                ? 'var(--color-danger)'
                : toast.tone === 'success'
                ? 'var(--color-deep-indigo)'
                : 'var(--text-primary)',
            color: 'var(--text-on-brand)',
            boxShadow: 'var(--shadow-lg)',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
