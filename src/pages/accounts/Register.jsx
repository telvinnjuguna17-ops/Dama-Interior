import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../lib/api';
import Loader from '../../components/Loader';
import '../../styles/auth-forms.css';

/**
 * Register — client self-registration only. Matches the backend exactly:
 * POST /api/v1/auth/register/ rejects any role other than 'client' (designer
 * accounts are admin-provisioned, see accounts.views.AdminCreateDesigner).
 * Only required fields are collected — no preferred_style/budget_range.
 */
export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role: 'client' }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed.');
        setLoading(false);
        return;
      }

      navigate('/login');
    } catch (err) {
      setError('Could not reach the server. Is the backend running?');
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
            <Loader label="Creating your account…" />
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <p className="auth-title">Get Started</p>
            <p className="auth-message">Create your client account.</p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3.5 py-3 text-sm">
                {error}
              </div>
            )}

            <div className="auth-flex">
              <Field label="Username" name="username" value={form.username} onChange={handleChange} required />
              <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>

            <Field
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button className="auth-submit" type="submit">
              Create Account
            </button>

            <p className="auth-signin">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, name, type = 'text', value, onChange, required }) {
  return (
    <label className="auth-field">
      <input
        className="auth-input"
        type={type}
        name={name}
        placeholder=" "
        required={required}
        value={value}
        onChange={onChange}
      />
      <span>{label}</span>
    </label>
  );
}