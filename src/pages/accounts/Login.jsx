import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../lib/api';
import Loader from '../../components/Loader';
import '../../styles/auth-forms.css';

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Enter both your username and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Invalid credentials.');
        setLoading(false);
        return;
      }

      localStorage.setItem('dama_access_token', data.access_token);
      localStorage.setItem('dama_refresh_token', data.refresh);
      localStorage.setItem('dama_username', data.username);
      localStorage.setItem('dama_role', data.role);

      if (onLoginSuccess) onLoginSuccess(data);

      const roleRoutes = {
        client: '/dashboards/client',
        designer: '/dashboards/designer',
        admin: '/dashboards/admin',
      };
      navigate(roleRoutes[data.role] || '/');
    } catch (err) {
      setError('Could not reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-espresso p-8">
      <div className="w-full max-w-[460px]">
        <Link to="/" className="block font-display text-xl text-parchment mb-8 text-center">
          Dama <span className="label text-brass-bright">INTERIORS</span>
        </Link>

        {loading ? (
          <div className="bg-white rounded-xl p-12 flex justify-center">
            <Loader label="Signing in…" />
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <p className="auth-title">Sign In</p>
            <p className="auth-message">Welcome back — enter your details.</p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3.5 py-3 text-sm">
                {error}
              </div>
            )}

            <div className="auth-flex">
              <label className="auth-field">
                <input
                  className="auth-input"
                  type="text"
                  placeholder=" "
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
                <span>Username</span>
              </label>

              <label className="auth-field">
                <input
                  className="auth-input"
                  type="password"
                  placeholder=" "
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <span>Password</span>
              </label>
            </div>

            <button className="auth-submit" type="submit">
              Sign In
            </button>

            <p className="auth-signin">
              Don't have an account? <Link to="/register">Register as a client</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}