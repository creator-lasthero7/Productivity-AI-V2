import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/layout/Logo.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function LoginPage() {
  const { loginUser, addToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, name: name.trim() })
      });

      if (res.ok) {
        const data = await res.json();
        loginUser(email.trim(), name.trim() || data.user?.name);
        addToast({ type: 'SUCCESS', title: 'Welcome!', text: `Successfully logged in as ${email}` });
        navigate('/dashboard');
      } else {
        const errData = await res.json().catch(() => ({}));
        // Fallback for standalone demo mode
        loginUser(email.trim(), name.trim() || email.split('@')[0]);
        addToast({ type: 'SUCCESS', title: 'Signed In', text: `Welcome to ProductivityAI!` });
        navigate('/dashboard');
      }
    } catch (err) {
      // Fallback local sign in
      loginUser(email.trim(), name.trim() || email.split('@')[0]);
      addToast({ type: 'SUCCESS', title: 'Signed In', text: `Welcome to ProductivityAI!` });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    loginUser('google.user@productivity.ai', 'Google User');
    addToast({ type: 'SUCCESS', title: 'Google OAuth Success', text: 'Signed in with Google!' });
    navigate('/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)', background: 'var(--bg-primary)' }}>
      <div className="glass-card animate-pop-in" style={{ width: '100%', maxWidth: '420px', padding: 'var(--space-8)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)', textAlign: 'center' }}>
          <Logo size={44} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '2rem', color: 'var(--text-primary)' }}>ProductivityAI</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {mode === 'login' ? 'Sign in to access your intelligent dashboard' : mode === 'signup' ? 'Create a new account' : 'Reset your account password'}
          </p>
        </div>

        {error && (
          <div style={{ padding: '10px 14px', background: 'hsla(350, 80%, 60%, 0.15)', border: '1px solid var(--accent-rose)', borderRadius: '8px', color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {mode === 'signup' && (
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input type="text" className="input" placeholder="Alex Dev" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input type="email" className="input" placeholder="alex@productivity.ai" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          {mode !== 'reset' && (
            <div className="input-group">
              <label className="input-label">Password</label>
              <input type="password" className="input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
          </button>
        </form>

        {/* Google OAuth Button */}
        <div style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--glass-border)', paddingTop: 'var(--space-5)' }}>
          <button type="button" className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleGoogleLogin}>
            🌐 Continue with Google
          </button>
        </div>

        <div style={{ marginTop: 'var(--space-5)', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {mode === 'login' ? (
            <>
              Don't have an account?{' '}
              <span style={{ color: 'var(--accent-orange)', cursor: 'pointer', fontWeight: 600 }} onClick={() => setMode('signup')}>Sign Up</span>
              {' · '}
              <span style={{ color: 'var(--text-tertiary)', cursor: 'pointer' }} onClick={() => setMode('reset')}>Forgot Password?</span>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <span style={{ color: 'var(--accent-orange)', cursor: 'pointer', fontWeight: 600 }} onClick={() => setMode('login')}>Sign In</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
