import { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function LoginPage() {
  const { login, authError, isFirebaseConfigured } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Califnco Admin</h1>
        <p className="muted" style={{ marginTop: 4 }}>
          Sign in with an administrator account to manage orders, dealers, and services.
        </p>

        {!isFirebaseConfigured && (
          <div className="alert-warn">
            Copy <code>admin/.env.example</code> to <code>admin/.env</code> and add your Firebase Web App config.
          </div>
        )}

        {(error || authError) && (
          <div className="alert-error">{error || authError}</div>
        )}

        <div className="field">
          <label>Admin Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@califnco.com"
          />
        </div>

        <div className="field">
          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 20, padding: '12px' }}
        >
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
