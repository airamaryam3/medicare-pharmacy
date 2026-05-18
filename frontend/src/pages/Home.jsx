import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <div style={styles.badge}>Your Community Pharmacy Online</div>
        <h1 style={styles.title}>💊 Welcome to MediCare Pharmacy</h1>
        <p style={styles.subtitle}>
          Order medicines, upload prescriptions, and request refills — all from the comfort of your home.
        </p>
        <div style={styles.buttons}>
          <Link to="/register"><button style={styles.btnPrimary}>Get Started</button></Link>
          <Link to="/medicines"><button style={styles.btnSecondary}>Browse Medicines</button></Link>
        </div>
      </div>

      <div style={styles.features}>
        {[
          { icon: '🛒', title: 'Easy Ordering', desc: 'Browse and order medicines online in minutes' },
          { icon: '📋', title: 'Prescription Upload', desc: 'Upload prescriptions securely for review' },
          { icon: '🔄', title: 'Quick Refills', desc: 'Request prescription refills with one click' },
          { icon: '👨‍⚕️', title: 'Expert Pharmacists', desc: 'Verified pharmacists review every order' },
        ].map((f) => (
          <div key={f.title} style={styles.featureCard}>
            <span style={styles.featureIcon}>{f.icon}</span>
            <h3 style={styles.featureTitle}>{f.title}</h3>
            <p style={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </div>

      <div style={styles.cta}>
        <h2 style={styles.ctaTitle}>Ready to get started?</h2>
        <p style={styles.ctaDesc}>Join thousands of patients who trust MediCare Pharmacy</p>
        <Link to="/register"><button style={styles.btnPrimary}>Create Free Account</button></Link>
      </div>
    </div>
  );
};

const styles = {
  container: { backgroundColor: '#FFF8F6', minHeight: '100vh' },
  hero: { textAlign: 'center', padding: '5rem 2rem 4rem', backgroundColor: '#FFF8F6' },
  badge: { display: 'inline-block', backgroundColor: '#FAECE7', color: '#993C1D', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '500', marginBottom: '1.5rem', border: '1px solid #F5C4B3' },
  title: { fontSize: '2.8rem', color: '#4A1B0C', marginBottom: '1rem', fontWeight: 'bold', lineHeight: 1.2 },
  subtitle: { fontSize: '1.1rem', color: '#993C1D', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.7 },
  buttons: { display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' },
  btnPrimary: { padding: '0.85rem 2rem', backgroundColor: '#D85A30', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1rem', fontWeight: '600', transition: 'background 0.2s' },
  btnSecondary: { padding: '0.85rem 2rem', backgroundColor: 'white', color: '#D85A30', border: '2px solid #D85A30', borderRadius: '10px', fontSize: '1rem', fontWeight: '600' },
  features: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', padding: '3rem 3rem', maxWidth: '1100px', margin: '0 auto' },
  featureCard: { backgroundColor: 'white', borderRadius: '14px', padding: '2rem 1.5rem', textAlign: 'center', border: '0.5px solid #F5C4B3' },
  featureIcon: { fontSize: '2.5rem', display: 'block', marginBottom: '1rem' },
  featureTitle: { fontSize: '1.05rem', color: '#4A1B0C', fontWeight: 'bold', marginBottom: '0.5rem' },
  featureDesc: { fontSize: '0.9rem', color: '#993C1D', lineHeight: 1.6 },
  cta: { textAlign: 'center', padding: '4rem 2rem', backgroundColor: '#D85A30', marginTop: '3rem' },
  ctaTitle: { fontSize: '2rem', color: 'white', marginBottom: '0.75rem', fontWeight: 'bold' },
  ctaDesc: { color: '#FAECE7', fontSize: '1rem', marginBottom: '2rem' },
};

export default Home;