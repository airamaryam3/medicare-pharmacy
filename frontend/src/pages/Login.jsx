import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/login', form);
      login(res.data.user, res.data.token);
      toast.success('Welcome back!');
      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'pharmacist') navigate('/pharmacist/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.icon}>💊</span>
          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Login to your MediCare account</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email Address</label>
            <input
              style={styles.input}
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account? <Link to="/register" style={styles.footerLink}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 65px)', backgroundColor: '#FFF8F6', padding: '2rem' },
  card: { backgroundColor: 'white', padding: '2.5rem', borderRadius: '16px', border: '0.5px solid #F5C4B3', width: '100%', maxWidth: '420px' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  icon: { fontSize: '2.5rem', display: 'block', marginBottom: '0.75rem' },
  title: { fontSize: '1.6rem', color: '#4A1B0C', fontWeight: 'bold', marginBottom: '0.4rem' },
  subtitle: { color: '#993C1D', fontSize: '0.9rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: { fontSize: '0.85rem', fontWeight: '600', color: '#4A1B0C' },
  input: { padding: '0.75rem 1rem', borderRadius: '10px', border: '1.5px solid #F5C4B3', fontSize: '0.95rem', outline: 'none', backgroundColor: '#FFF8F6', color: '#4A1B0C' },
  button: { padding: '0.85rem', backgroundColor: '#B84820', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', marginTop: '0.5rem' },
  footer: { textAlign: 'center', marginTop: '1.5rem', color: '#993C1D', fontSize: '0.9rem' },
  footerLink: { color: '#B84820', fontWeight: '600', textDecoration: 'none' },
};

export default Login;