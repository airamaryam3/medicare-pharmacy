import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [codes, setCodes] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMedicine, setNewMedicine] = useState({
    name: '', description: '', price: '', stock: '', category: '', requires_prescription: false,
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [uRes, cRes, mRes] = await Promise.all([
        API.get('/admin/users'),
        API.get('/admin/codes'),
        API.get('/medicines'),
      ]);
      setUsers(uRes.data);
      setCodes(cRes.data);
      setMedicines(mRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const generateCode = async () => {
    try {
      const res = await API.post('/admin/generate-code');
      toast.success(`Code generated: ${res.data.code}`);
      fetchAll();
    } catch (err) {
      toast.error('Failed to generate code');
    }
  };

  const addMedicine = async (e) => {
    e.preventDefault();
    try {
      await API.post('/medicines', newMedicine);
      toast.success('Medicine added!');
      setNewMedicine({ name: '', description: '', price: '', stock: '', category: '', requires_prescription: false });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add medicine');
    }
  };

  const deleteMedicine = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    try {
      await API.delete(`/medicines/${id}`);
      toast.success('Medicine deleted');
      fetchAll();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/login');
  };

  const roleColors = {
    user: { bg: '#FAECE7', color: '#993C1D' },
    pharmacist: { bg: '#E8F5E9', color: '#2E7D32' },
    admin: { bg: '#F3E5F5', color: '#6A1B9A' },
  };

  const navTabs = [
    { key: 'users', icon: '👥', label: 'Users' },
    { key: 'codes', icon: '🔑', label: 'Pharmacist Codes' },
    { key: 'medicines', icon: '💊', label: 'Medicines' },
  ];

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>💊 MediCare</div>
        <div style={styles.roleTag}>Admin Panel</div>
        {navTabs.map((item) => (
          <div
            key={item.key}
            style={tab === item.key ? styles.navActive : styles.navItem}
            onClick={() => setTab(item.key)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
        <div style={styles.sidebarBottom}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <p style={styles.userName}>{user?.name}</p>
              <p style={styles.userRole}>Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>🚪 Logout</button>
        </div>
      </div>

      {/* Main */}
      <div style={styles.main}>
        <div style={styles.topbar}>
          <div>
            <h2 style={styles.pageTitle}>
              {tab === 'users' ? '👥 User Management' : tab === 'codes' ? '🔑 Pharmacist Codes' : '💊 Medicine Management'}
            </h2>
            <p style={styles.pageSubtitle}>
              {tab === 'users' ? `${users.length} total users` : tab === 'codes' ? `${codes.filter(c => !c.is_used).length} available codes` : `${medicines.length} medicines in stock`}
            </p>
          </div>
        </div>

        {loading ? <p style={styles.center}>Loading...</p> : (
          <>
            {/* Users Tab */}
            {tab === 'users' && (
              <div style={styles.cardList}>
                {users.map((u) => (
                  <div key={u.id} style={styles.card}>
                    <div style={styles.cardHeader}>
                      <div style={styles.userRow}>
                        <div style={styles.userAvatar}>{u.name.charAt(0).toUpperCase()}</div>
                        <div>
                          <p style={styles.cardName}>{u.name}</p>
                          <p style={styles.cardEmail}>📧 {u.email}</p>
                        </div>
                      </div>
                      <div style={styles.cardActions}>
                        <span style={{ ...styles.badge, backgroundColor: roleColors[u.role]?.bg, color: roleColors[u.role]?.color }}>
                          {u.role.toUpperCase()}
                        </span>
                        {u.role !== 'admin' && (
                          <button style={styles.deleteBtn} onClick={() => deleteUser(u.id)}>🗑️ Delete</button>
                        )}
                      </div>
                    </div>
                    <p style={styles.detail}>📅 Joined: {new Date(u.created_at).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Codes Tab */}
            {tab === 'codes' && (
              <div>
                <button style={styles.generateBtn} onClick={generateCode}>
                  ➕ Generate New Pharmacist Code
                </button>
                <div style={styles.cardList}>
                  {codes.map((c) => (
                    <div key={c.id} style={styles.card}>
                      <div style={styles.cardHeader}>
                        <span style={styles.code}>{c.code}</span>
                        <span style={{ ...styles.badge, backgroundColor: c.is_used ? '#FFEBEE' : '#E8F5E9', color: c.is_used ? '#C62828' : '#2E7D32' }}>
                          {c.is_used ? 'USED' : 'AVAILABLE'}
                        </span>
                      </div>
                      <p style={styles.detail}>📅 {new Date(c.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Medicines Tab */}
            {tab === 'medicines' && (
              <div>
                <div style={styles.formCard}>
                  <h3 style={styles.formTitle}>➕ Add New Medicine</h3>
                  <form onSubmit={addMedicine} style={styles.form}>
                    <input style={styles.input} placeholder="Medicine name" value={newMedicine.name} onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })} required />
                    <input style={styles.input} placeholder="Description" value={newMedicine.description} onChange={(e) => setNewMedicine({ ...newMedicine, description: e.target.value })} />
                    <input style={styles.input} type="number" placeholder="Price" value={newMedicine.price} onChange={(e) => setNewMedicine({ ...newMedicine, price: e.target.value })} required />
                    <input style={styles.input} type="number" placeholder="Stock quantity" value={newMedicine.stock} onChange={(e) => setNewMedicine({ ...newMedicine, stock: e.target.value })} required />
                    <input style={styles.input} placeholder="Category" value={newMedicine.category} onChange={(e) => setNewMedicine({ ...newMedicine, category: e.target.value })} />
                    <label style={styles.checkLabel}>
                      <input type="checkbox" checked={newMedicine.requires_prescription} onChange={(e) => setNewMedicine({ ...newMedicine, requires_prescription: e.target.checked })} />
                      {' '}Requires Prescription
                    </label>
                    <button style={styles.addBtn} type="submit">Add Medicine</button>
                  </form>
                </div>
                <div style={styles.cardList}>
                  {medicines.map((m) => (
                    <div key={m.id} style={styles.card}>
                      <div style={styles.cardHeader}>
                        <div>
                          <p style={styles.cardName}>{m.name}</p>
                          <p style={styles.detail}>📁 {m.category} | 💰 ${m.price} | 📦 Stock: {m.stock}</p>
                        </div>
                        <div style={styles.cardActions}>
                          <span style={{ ...styles.badge, backgroundColor: m.requires_prescription ? '#FAECE7' : '#E8F5E9', color: m.requires_prescription ? '#993C1D' : '#2E7D32' }}>
                            {m.requires_prescription ? 'Rx Required' : 'OTC'}
                          </span>
                          <button style={styles.deleteBtn} onClick={() => deleteMedicine(m.id)}>🗑️ Delete</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  shell: { display: 'flex', minHeight: '100vh', backgroundColor: '#FFF8F6' },
  sidebar: { width: '230px', backgroundColor: '#D85A30', display: 'flex', flexDirection: 'column', padding: '1.5rem 0', flexShrink: 0, minHeight: '100vh' },
  logo: { color: 'white', fontSize: '1.2rem', fontWeight: 'bold', padding: '0 1.25rem 0.5rem' },
  roleTag: { color: '#FAECE7', fontSize: '0.75rem', padding: '0 1.25rem 1.25rem', borderBottom: '0.5px solid #F0997B', marginBottom: '0.75rem' },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '0.65rem 1.25rem', color: '#FAECE7', fontSize: '0.9rem', cursor: 'pointer' },
  navActive: { display: 'flex', alignItems: 'center', gap: '10px', padding: '0.65rem 1.25rem', color: 'white', fontSize: '0.9rem', cursor: 'pointer', backgroundColor: '#993C1D', borderLeft: '3px solid white', fontWeight: '600' },
  sidebarBottom: { marginTop: 'auto', borderTop: '0.5px solid #F0997B', padding: '1rem 1.25rem 0' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#993C1D', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 },
  userName: { color: 'white', fontSize: '0.85rem', fontWeight: '600', margin: 0 },
  userRole: { color: '#FAECE7', fontSize: '0.75rem', margin: 0 },
  logoutBtn: { background: 'none', border: 'none', color: '#FAECE7', fontSize: '0.85rem', cursor: 'pointer', padding: 0 },
  main: { flex: 1, padding: '2rem', overflowY: 'auto' },
  topbar: { marginBottom: '1.5rem' },
  pageTitle: { fontSize: '1.6rem', color: '#4A1B0C', fontWeight: 'bold', margin: 0 },
  pageSubtitle: { color: '#993C1D', fontSize: '0.9rem', marginTop: '4px' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  card: { backgroundColor: 'white', borderRadius: '14px', border: '0.5px solid #F5C4B3', padding: '1.25rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' },
  userRow: { display: 'flex', alignItems: 'center', gap: '12px' },
  userAvatar: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#FAECE7', color: '#D85A30', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem', flexShrink: 0 },
  cardName: { color: '#4A1B0C', fontWeight: 'bold', fontSize: '0.95rem', margin: 0 },
  cardEmail: { color: '#993C1D', fontSize: '0.85rem', margin: '2px 0 0' },
  cardActions: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  badge: { padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' },
  deleteBtn: { padding: '0.4rem 0.85rem', backgroundColor: '#FFEBEE', color: '#C62828', border: '1px solid #C62828', borderRadius: '8px', fontWeight: '600', fontSize: '0.8rem', cursor: 'pointer' },
  detail: { color: '#993C1D', fontSize: '0.85rem', margin: 0 },
  code: { fontFamily: 'monospace', fontSize: '1rem', fontWeight: 'bold', color: '#4A1B0C', backgroundColor: '#FAECE7', padding: '0.3rem 0.75rem', borderRadius: '6px' },
  generateBtn: { padding: '0.75rem 1.5rem', backgroundColor: '#D85A30', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', fontSize: '0.95rem', marginBottom: '1.5rem', cursor: 'pointer' },
  formCard: { backgroundColor: 'white', borderRadius: '14px', border: '0.5px solid #F5C4B3', padding: '1.5rem', marginBottom: '1.5rem' },
  formTitle: { color: '#4A1B0C', fontWeight: 'bold', marginBottom: '1rem', fontSize: '1rem' },
  form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  input: { padding: '0.7rem 1rem', borderRadius: '10px', border: '1.5px solid #F5C4B3', fontSize: '0.9rem', backgroundColor: '#FFF8F6', color: '#4A1B0C', outline: 'none' },
  checkLabel: { display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#4A1B0C', fontSize: '0.9rem' },
  addBtn: { padding: '0.75rem', backgroundColor: '#D85A30', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', fontSize: '0.95rem', cursor: 'pointer', gridColumn: 'span 2' },
  center: { textAlign: 'center', color: '#993C1D', marginTop: '3rem' },
};

export default AdminDashboard;