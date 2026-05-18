import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>✚ MediCare</Link>
      <div style={styles.links}>
        <Link to="/medicines" style={styles.link}>Medicines</Link>
        {!user ? (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register"><button style={styles.registerBtn}>Register</button></Link>
          </>
        ) : (
          <>
            <span style={styles.welcome}>Hi, {user.name}</span>
            {user.role === 'user' && <Link to="/dashboard" style={styles.link}>Dashboard</Link>}
            {user.role === 'pharmacist' && <Link to="/pharmacist/dashboard" style={styles.link}>Dashboard</Link>}
            {user.role === 'admin' && <Link to="/admin/dashboard" style={styles.link}>Dashboard</Link>}
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', backgroundColor: '#B84820', boxShadow: '0 2px 8px rgba(184,72,32,0.3)' },
  logo: { color: 'white', fontSize: '1.4rem', fontWeight: 'bold', textDecoration: 'none' },
  links: { display: 'flex', alignItems: 'center', gap: '1.5rem' },
  link: { color: '#FAECE7', textDecoration: 'none', fontSize: '0.95rem', fontWeight: '500' },
  welcome: { color: '#F5C4B3', fontSize: '0.9rem' },
  registerBtn: { padding: '0.45rem 1.2rem', backgroundColor: 'white', color: '#B84820', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '0.9rem' },
  logoutBtn: { padding: '0.45rem 1.2rem', backgroundColor: 'transparent', color: 'white', border: '1.5px solid #FAECE7', borderRadius: '8px', fontWeight: '500', fontSize: '0.9rem' },
};

export default Navbar;