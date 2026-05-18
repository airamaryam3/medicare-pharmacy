import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const coral = {
  bg: '#FFF8F6',
  sidebar: '#D85A30',
  sidebarDark: '#993C1D',
  accent: '#F0997B',
  light: '#FAECE7',
  border: '#F5C4B3',
  text: '#4A1B0C',
  muted: '#993C1D',
};

const navItems = [
  { icon: '🏠', label: 'Dashboard', path: '/dashboard' },
  { icon: '📋', label: 'Prescriptions', path: '/prescriptions' },
  { icon: '💊', label: 'Medicines', path: '/medicines' },
  { icon: '🛒', label: 'My Cart', path: '/cart' },
  { icon: '🔄', label: 'Refill Requests', path: '/refills' },
  { icon: '📦', label: 'My Orders', path: '/orders' },
];

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/login');
  };

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>💊 Pharmacy</div>
        {navItems.map((item) => (
          <Link key={item.path} to={item.path} style={styles.navLink}>
            <div style={styles.navItem}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          </Link>
        ))}
        <div style={styles.logoutArea}>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {/* Top bar */}
        <div style={styles.topbar}>
          <div>
            <h2 style={styles.welcomeTitle}>Welcome back, {user?.name}! 👋</h2>
            <p style={styles.welcomeSub}>Here's what's happening with your pharmacy.</p>
          </div>
          <div style={styles.avatar}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Quick Action Cards */}
        <div style={styles.cardGrid}>
          {[
            { icon: '💊', title: 'Browse Medicines', desc: 'Search and order medicines', path: '/medicines' },
            { icon: '🛒', title: 'My Cart', desc: 'View and checkout your cart', path: '/cart' },
            { icon: '📋', title: 'Prescriptions', desc: 'Upload and manage prescriptions', path: '/prescriptions' },
            { icon: '🔄', title: 'Refill Requests', desc: 'Request prescription refills', path: '/refills' },
            { icon: '📦', title: 'My Orders', desc: 'Track your orders', path: '/orders' },
          ].map((card) => (
            <Link to={card.path} key={card.path} style={{ textDecoration: 'none' }}>
              <div style={styles.card}>
                <div style={styles.cardIcon}>{card.icon}</div>
                <div>
                  <h3 style={styles.cardTitle}>{card.title}</h3>
                  <p style={styles.cardDesc}>{card.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  shell: { display: 'flex', minHeight: 'calc(100vh - 0px)', backgroundColor: '#FFF8F6' },
  sidebar: { width: '220px', backgroundColor: '#D85A30', display: 'flex', flexDirection: 'column', padding: '1.5rem 0', flexShrink: 0, minHeight: '100vh' },
  logo: { color: 'white', fontSize: '1.2rem', fontWeight: 'bold', padding: '0 1.25rem 1.5rem', borderBottom: '0.5px solid #F0997B', marginBottom: '0.5rem' },
  navLink: { textDecoration: 'none' },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '0.65rem 1.25rem', color: '#FAECE7', fontSize: '0.9rem', cursor: 'pointer' },
  logoutArea: { marginTop: 'auto', borderTop: '0.5px solid #F0997B', padding: '1rem 1.25rem 0' },
  logoutBtn: { background: 'none', border: 'none', color: '#FAECE7', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  main: { flex: 1, padding: '2rem' },
  topbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  welcomeTitle: { fontSize: '1.4rem', color: '#4A1B0C', fontWeight: 'bold' },
  welcomeSub: { color: '#993C1D', fontSize: '0.9rem', marginTop: '4px' },
  avatar: { width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#D85A30', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.1rem' },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  card: { backgroundColor: 'white', borderRadius: '12px', border: '0.5px solid #F5C4B3', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' },
  cardIcon: { fontSize: '1.8rem', backgroundColor: '#FAECE7', borderRadius: '10px', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle: { color: '#4A1B0C', fontSize: '0.95rem', fontWeight: 'bold', margin: 0 },
  cardDesc: { color: '#993C1D', fontSize: '0.8rem', marginTop: '4px' },
};

export default UserDashboard;