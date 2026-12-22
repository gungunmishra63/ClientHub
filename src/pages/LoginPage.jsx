import { useState } from 'react';
import { CheckCircle2, Layers, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, register, loginDemo, isFirebaseConfigured } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="brand-logo">
          <div className="brand-icon">
            <Layers size={20} />
          </div>
          <div>
            <span className="brand-name">ClientHub</span>
            <span className="brand-tag">Customer Management CRM</span>
          </div>
        </div>

        <div className="auth-hero-content">
          <h1>Turn every customer interaction into lasting revenue.</h1>
          <p>
            Manage client profiles, track high-intent leads, visualize your sales pipeline, and
            never miss a follow-up — all from one unified workspace.
          </p>

          <div className="auth-feature-list">
            {[
              'Real-time Firestore sync & Firebase Authentication',
              'Visual Kanban sales pipeline with deal tracking',
              'Automated overdue & upcoming follow-up reminders',
              'Interactive Chart.js revenue & conversion analytics',
            ].map((item) => (
              <div className="auth-feature" key={item}>
                <div className="auth-feature-icon">
                  <CheckCircle2 size={17} />
                </div>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: '12.5px', color: '#94a3b8' }}>
          ClientHub CRM &copy; {new Date().getFullYear()} — Built with React &amp; Firebase
        </p>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '6px' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '22px', fontSize: '13.5px' }}>
            {mode === 'login'
              ? 'Sign in to access your ClientHub CRM dashboard.'
              : 'Get started with your team workspace in seconds.'}
          </p>

          {error && (
            <div
              style={{
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                marginBottom: '16px',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={16}
                    style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <input
                    className="input"
                    style={{ paddingLeft: 36 }}
                    type="text"
                    placeholder="Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Work Email</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px', marginTop: '4px' }}
              disabled={submitting || !isFirebaseConfigured}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In with Firebase'
                : 'Create Firebase Account'}
            </button>
          </form>

          {!isFirebaseConfigured && (
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px', textAlign: 'center' }}>
              Add your Firebase keys in <code>.env</code> to enable cloud auth, or explore now in Demo Mode:
            </p>
          )}

          <div style={{ margin: '16px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-color)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border-color)' }} />
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', padding: '10px' }}
            onClick={() => loginDemo()}
          >
            <Sparkles size={16} color="var(--accent-primary)" />
            <span>Continue in Demo Workspace</span>
          </button>

          <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              style={{ color: 'var(--accent-primary)', fontWeight: 600 }}
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
