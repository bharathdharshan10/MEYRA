import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login, authNotice, clearNotice } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = {};
    if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Enter a valid email address.';
    if (!form.password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    setError('');
    if (Object.keys(errors).length) return;

    clearNotice();
    setSubmitting(true);
    try {
      // On success AuthContext flips to "authenticated" and <PublicRoute> redirects to /dashboard.
      await login({ email: form.email.trim(), password: form.password });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue to your MEYRA workspace."
      footer={
        <>
          New to MEYRA?{' '}
          <Link
            to="/register"
            className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline underline-offset-2"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-lg">
        {authNotice && !error && <Alert tone="info">{authNotice}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <FormField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update('email')}
          error={fieldErrors.email}
          disabled={submitting}
          autoFocus
        />
        <FormField
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={update('password')}
          error={fieldErrors.password}
          disabled={submitting}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-sm px-md py-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change"
        >
          {submitting && <Spinner />}
          <span>{submitting ? 'Logging in...' : 'Log in'}</span>
        </button>
      </form>
    </AuthLayout>
  );
}
