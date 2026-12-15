import { useState } from 'react';
import { useRouter } from 'next/router';
import { setAuthToken } from '../lib/api';
import { authService } from '../lib/services';
import { measurePageLoad } from '../lib/performance';
import styles from '../styles/LoginPage.module.css';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      performance.mark('login-start');
      const data = await authService.login(email, password);
      performance.mark('login-end');
      performance.measure('login-response', 'login-start', 'login-end');
      measurePageLoad('login-response');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuthToken(data.token);

      router.replace('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <section className={styles.card} aria-labelledby="login-title">
        <div className={styles.formPanel}>
          <div className={styles.brand}>Personal Productivity Hub</div>
          <div className={styles.headingBlock}>
            <p className={styles.eyebrow}>Welcome back</p>
            <h1 id="login-title" className={styles.title}>Hello Again!</h1>
            <p className={styles.subtitle}>Sign in to continue to your personal hub.</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className={styles.input}
              />
            </div>

            {error && <p className={styles.error} role="alert">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={styles.button}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>

        <div className={styles.visualPanel} aria-hidden="true">
          <div className={styles.visualOverlay}>
            <p>Plan less. Achieve more.</p>
            <span>Your goals, books, interviews, and progress in one place.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
