import React, { useEffect, useState } from 'react';
import { HelpCircle, Send, Trash2 } from 'lucide-react';
import { apiRequest } from '../utils/api';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';

const FAQS = [
  {
    q: 'How do I switch between kg/cm and lbs/in?',
    a: 'Go to Settings → Measurement Units and choose Metric or Imperial. All weights, charts, and reports convert automatically.',
  },
  {
    q: 'How is my personal data protected?',
    a: 'Passwords are encrypted using bcryptjs, API endpoints require signed JWT tokens, and every record checks user ownership so nobody else can view or modify your private logs.',
  },
  {
    q: 'How do I export a PDF or CSV report?',
    a: 'Open Reports & Export, pick a date range (7 days, 30 days, or All Time), and click any CSV download button or "Export / Print PDF" to save a clean PDF.',
  },
  {
    q: 'Can I hide my profile from community search?',
    a: 'Yes! Go to Settings and uncheck "Public Profile". Your profile will immediately be hidden from Search & People.',
  },
];

export default function Support() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ category: 'feedback', subject: '', message: '', priority: 'medium' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  async function loadTickets() {
    try {
      setTickets(await apiRequest('/support'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await apiRequest('/support', { method: 'POST', body: form });
      setForm({ category: 'feedback', subject: '', message: '', priority: 'medium' });
      setMsg('Support ticket submitted! Thank you for your feedback.');
      loadTickets();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    await apiRequest(`/support/${id}`, { method: 'DELETE' });
    setTickets((prev) => prev.filter((t) => t._id !== id));
  }

  return (
    <>
      <div>
        <h1 className="page-title">
          <BlurText text="Feedback, Support & FAQs" />
        </h1>
        <p className="muted">Report issues, request features, or browse quick user guides.</p>
      </div>

      {msg && <div className="alert-box alert-success">{msg}</div>}
      {error && <div className="alert-box alert-error">{error}</div>}

      <div className="grid-2">
        <SpotlightCard>
          <h2 className="section-title" style={{ marginBottom: '0.9rem' }}>
            Contact Support / Send Feedback
          </h2>
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field">
              <label>Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="feedback">General Feedback</option>
                <option value="bug">Report a Bug / Issue</option>
                <option value="feature">Feature Request</option>
                <option value="account">Account Assistance</option>
              </select>
            </div>

            <div className="field">
              <label>Priority</label>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="field full">
              <label>Subject</label>
              <input
                className="input"
                required
                placeholder="Brief summary of your question or feedback"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div className="field full">
              <label>Message</label>
              <textarea
                className="textarea"
                required
                placeholder="Describe how we can help..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <div className="field full">
              <button type="submit" className="btn btn-primary">
                <Send size={15} /> Submit Request
              </button>
            </div>
          </form>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(177, 158, 239, 0.18)">
          <h2 className="section-title" style={{ marginBottom: '0.9rem' }}>
            <HelpCircle size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            User Guide &amp; FAQs
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {FAQS.map((f) => (
              <details
                key={f.q}
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '0.75rem 0.9rem',
                }}
              >
                <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }}>{f.q}</summary>
                <p className="muted" style={{ marginTop: '0.45rem', fontSize: '0.84rem' }}>
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </SpotlightCard>
      </div>

      <SpotlightCard>
        <h2 className="section-title" style={{ marginBottom: '0.8rem' }}>
          Your Submitted Tickets ({tickets.length})
        </h2>
        {tickets.length === 0 ? (
          <p className="muted">No support requests submitted yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id}>
                    <td className="mono muted">{new Date(t.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className="tag tag-muted">{t.category}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{t.subject}</td>
                    <td>{t.priority}</td>
                    <td>
                      <span className="tag">{t.status}</span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t._id)} aria-label="Delete">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SpotlightCard>
    </>
  );
}
