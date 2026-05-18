import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../api/axios';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', pharmacist_code: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        pharmacist_code: form.pharmacist_code.trim().toUpperCase(),
      };
      await API.post('/auth/register', payload);
      toast.success('Account created! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.icon}>✚</span>
          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Join MediCare Pharmacy today</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input
              style={styles.input}
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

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
              placeholder="Create a password"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Account Type</label>
            <select style={styles.input} name="role" value={form.role} onChange={handleChange}>
              <option value="user">Customer</option>
              <option value="pharmacist">Pharmacist</option>
            </select>
          </div>

          {form.role === 'pharmacist' && (
            <div style={styles.field}>
              <label style={styles.label}>Pharmacist Verification Code</label>
              <input
                style={styles.input}
                type="text"
                name="pharmacist_code"
                value={form.pharmacist_code}
                onChange={handleChange}
                placeholder="Enter verification code"
                required
              />
              <span style={styles.codeHint}>
                Enter the code exactly as shown in the Admin dashboard (e.g. PHARM-3A9F12BC)
              </span>
            </div>
          )}

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={styles.footerLink}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 65px)', backgroundColor: '#FFF8F6', padding: '2rem' },
  card: { backgroundColor: 'white', padding: '2.5rem', borderRadius: '16px', border: '0.5px solid #F5C4B3', width: '100%', maxWidth: '420px' },
  header: { textAlign: 'center', marginBottom: '2rem' },
  icon: { fontSize: '2rem', display: 'block', marginBottom: '0.75rem', color: '#B84820', fontWeight: 'bold' },
  title: { fontSize: '1.6rem', color: '#4A1B0C', fontWeight: 'bold', marginBottom: '0.4rem' },
  subtitle: { color: '#993C1D', fontSize: '0.9rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: { fontSize: '0.85rem', fontWeight: '600', color: '#4A1B0C' },
  input: { padding: '0.75rem 1rem', borderRadius: '10px', border: '1.5px solid #F5C4B3', fontSize: '0.95rem', outline: 'none', backgroundColor: '#FFF8F6', color: '#4A1B0C' },
  codeHint: { fontSize: '0.75rem', color: '#993C1D', fontStyle: 'italic' },
  button: { padding: '0.85rem', backgroundColor: '#B84820', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', marginTop: '0.5rem', cursor: 'pointer' },
  footer: { textAlign: 'center', marginTop: '1.5rem', color: '#993C1D', fontSize: '0.9rem' },
  footerLink: { color: '#B84820', fontWeight: '600', textDecoration: 'none' },
};

export default Register;