import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Globe, Search, Sparkles, Tag, X } from 'lucide-react';
import { useStivora } from '../context/StivoraContext';
import { getLiveSearchSuggestions } from '../engine/searchEngine';
import type { SearchSuggestion } from '../types/story';

interface SearchBarProps {
  initialQuery?: string;
  compact?: boolean;
  placeholder?: string;
  onSearchSubmit?: (query: string) => void;
}

const GROUP_TITLES: Record<SearchSuggestion['group'], string> = {
  exact: 'Best Match',
  similar: 'Similar Stories',
  category: 'Categories',
  language: 'Languages',
  'ai-idea': 'Create with AI',
};

export function SearchBar({
  initialQuery = '',
  compact = false,
  placeholder = 'Search any story, character ("Ali"), language, or idea...',
  onSearchSubmit,
}: SearchBarProps) {
  const { allStories } = useStivora();
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(
    () => getLiveSearchSuggestions(allStories, query),
    [allStories, query]
  );

  const grouped = useMemo(() => {
    const groups: { group: SearchSuggestion['group']; items: SearchSuggestion[] }[] = [];
    const order: SearchSuggestion['group'][] = ['exact', 'similar', 'category', 'language', 'ai-idea'];
    for (const g of order) {
      const items = suggestions.filter((s) => s.group === g);
      if (items.length > 0) groups.push({ group: g, items });
    }
    return groups;
  }, [suggestions]);

  const flatItems = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  const handleSelectSuggestion = (item: SearchSuggestion) => {
    setOpen(false);
    if (item.storyId) {
      navigate(`/story/${item.storyId}`);
      return;
    }
    if (item.categoryId) {
      navigate(`/category/${item.categoryId}`);
      return;
    }
    if (item.createPrefill) {
      navigate('/create', { state: { prefill: item.createPrefill } });
      return;
    }
    const targetQ = item.queryValue || query;
    setQuery(targetQ);
    if (onSearchSubmit) {
      onSearchSubmit(targetQ);
    } else {
      navigate(`/search?q=${encodeURIComponent(targetQ)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    if (activeIndex >= 0 && flatItems[activeIndex]) {
      handleSelectSuggestion(flatItems[activeIndex]);
      return;
    }
    if (onSearchSubmit) {
      onSearchSubmit(query.trim());
    } else {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || flatItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const renderGroupIcon = (group: SearchSuggestion['group']) => {
    if (group === 'ai-idea') return <Sparkles size={15} style={{ color: 'var(--color-vibrant-pink)' }} />;
    if (group === 'category') return <Tag size={15} style={{ color: 'var(--color-royal-purple)' }} />;
    if (group === 'language') return <Globe size={15} style={{ color: 'var(--color-royal-blue)' }} />;
    return <BookOpen size={15} style={{ color: 'var(--color-royal-blue)' }} />;
  };

  return (
    <div ref={wrapperRef} className="search-box-wrapper">
      <form onSubmit={handleSubmit} role="search" aria-label="Search stories">
        <div className={`search-input-shell ${compact ? 'compact' : ''}`}>
          <Search size={compact ? 17 : 20} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="search"
            className="search-input-field"
            value={query}
            placeholder={placeholder}
            aria-label="Search stories"
            aria-expanded={open}
            aria-autocomplete="list"
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(-1);
              }}
              aria-label="Clear search"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-muted)',
                display: 'inline-flex',
                padding: '4px',
              }}
            >
              <X size={16} />
            </button>
          )}
          <button
            type="submit"
            className={`btn btn-primary ${compact ? 'btn-sm' : ''}`}
            style={{ minHeight: compact ? '34px' : '40px' }}
          >
            Search
          </button>
        </div>
      </form>

      {open && flatItems.length > 0 && (
        <div className="search-suggestions-dropdown" role="listbox" aria-label="Search suggestions">
          {grouped.map((g) => (
            <div key={g.group}>
              <div className="suggestion-group-label">{GROUP_TITLES[g.group]}</div>
              {g.items.map((item) => {
                const flatIdx = flatItems.findIndex((f) => f.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={flatIdx === activeIndex}
                    className="suggestion-item"
                    onClick={() => handleSelectSuggestion(item)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      {renderGroupIcon(item.group)}
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: '0.92rem',
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.label}
                        </div>
                        {item.sublabel && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {item.sublabel}
                          </div>
                        )}
                      </div>
                    </div>
                    {item.storyType && (
                      <span
                        className={`badge ${
                          item.storyType === 'verified'
                            ? 'badge-verified'
                            : item.storyType === 'personalized'
                            ? 'badge-personalized'
                            : 'badge-ai'
                        }`}
                      >
                        {item.storyType === 'verified'
                          ? 'Verified'
                          : item.storyType === 'personalized'
                          ? 'Personalized'
                          : 'AI Original'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
