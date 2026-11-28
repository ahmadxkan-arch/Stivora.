import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Mail, Send, Shield } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { apiSubmitContact } from '../services/apiClient';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<{ id: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiSubmitContact({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
      });
      setTicketInfo({ id: res.ticketId, message: res.message });
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Could not send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section-block" style={{ maxWidth: '820px' }}>
      <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', marginBottom: '8px' }}>
        Contact &amp; Support
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Questions about stories, language voices, copyright, or child safety? We would love to hear from you.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Mail size={20} style={{ color: 'var(--color-royal-blue)', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>General Support</div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {BRAND_CONFIG.supportEmail}
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Shield size={20} style={{ color: 'var(--color-success)', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>Safety &amp; Content Desk</div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {BRAND_CONFIG.safetyEmail}
            </div>
          </div>
        </div>
      </div>

      {ticketInfo ? (
        <div className="alert-banner success" role="status">
          <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>{ticketInfo.message}</div>
            <div style={{ fontSize: '0.85rem', marginTop: '4px' }}>
              Reference ID: {ticketInfo.id}
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="card"
          style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '16px' }}
          noValidate
        >
          {error && (
            <div className="alert-banner error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '14px',
            }}
          >
            <div className="form-field">
              <label htmlFor="contact-name" className="form-label">
                Your Name *
              </label>
              <input
                id="contact-name"
                type="text"
                className="input-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-email" className="form-label">
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                className="input-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="contact-topic" className="form-label">
              Topic
            </label>
            <select
              id="contact-topic"
              className="select-control"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="General Feedback">General Feedback</option>
              <option value="Verified Story Source">Verified Story Source / Correction</option>
              <option value="Voice or Language Request">Voice or Language Request</option>
              <option value="Safety & Moderation">Safety &amp; Moderation</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="contact-message" className="form-label">
              Message *
            </label>
            <textarea
              id="contact-message"
              rows={4}
              className="textarea-control"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ alignSelf: 'flex-start' }}>
            <Send size={16} />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
