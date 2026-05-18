import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const statusColors = {
  pending: { bg: '#FFF3E0', color: '#E65100' },
  approved: { bg: '#E8F5E9', color: '#2E7D32' },
  rejected: { bg: '#FFEBEE', color: '#C62828' },
  confirmed: { bg: '#FAECE7', color: '#993C1D' },
  processing: { bg: '#F3E5F5', color: '#6A1B9A' },
  delivered: { bg: '#E8F5E9', color: '#2E7D32' },
  cancelled: { bg: '#FFEBEE', color: '#C62828' },
};

const PharmacistDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('prescriptions');
  const [prescriptions, setPrescriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [refills, setRefills] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, rRes] = await Promise.all([
        API.get('/prescriptions?status=pending'),
        API.get('/orders'),
        API.get('/refills'),
      ]);
      setPrescriptions(pRes.data);
      setOrders(oRes.data);
      setRefills(rRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const reviewPrescription = async (id, status) => {
    try {
      await API.put(`/prescriptions/${id}/review`, { status, notes: `${status} by pharmacist` });
      toast.success(`Prescription ${status}!`);
      fetchAll();
    } catch (err) {
      toast.error('Failed to update prescription');
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await API.put(`/orders/${id}/status`, { status });
      toast.success('Order updated!');
      fetchAll();
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  const reviewRefill = async (id, status) => {
    try {
      await API.put(`/refills/${id}/review`, { status, notes: `${status} by pharmacist` });
      toast.success(`Refill ${status}!`);
      fetchAll();
    } catch (err) {
      toast.error('Failed to update refill');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out!');
    navigate('/login');
  };

  const navItems = [
    { icon: '🏠', label: 'Dashboard', tab: 'prescriptions' },
    { icon: '📋', label: 'Prescriptions', tab: 'prescriptions' },
    { icon: '📦', label: 'Orders', tab: 'orders' },
    { icon: '🔄', label: 'Refill Requests', tab: 'refills' },
  ];

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>💊 MediCare</div>
        <div style={styles.roleTag}>Pharmacist Panel</div>
        {navItems.map((item) => (
          <div
            key={item.tab + item.label}
            style={tab === item.tab ? styles.navActive : styles.navItem}
            onClick={() => setTab(item.tab)}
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
              <p style={styles.userRole}>Pharmacist</p>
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
              {tab === 'prescriptions' ? '📋 Prescriptions' : tab === 'orders' ? '📦 Orders' : '🔄 Refill Requests'}
            </h2>
            <p style={styles.pageSubtitle}>Manage and review patient requests</p>
          </div>
          <div style={styles.statsRow}>
            <div style={styles.statPill}>📋 {prescriptions.length} pending</div>
            <div style={styles.statPill}>📦 {orders.length} orders</div>
            <div style={styles.statPill}>🔄 {refills.length} refills</div>
          </div>
        </div>

        {/* Tab buttons */}
        <div style={styles.tabs}>
          {['prescriptions', 'orders', 'refills'].map((t) => (
            <button
              key={t}
              style={tab === t ? styles.activeTab : styles.tab}
              onClick={() => setTab(t)}
            >
              {t === 'prescriptions' ? '📋 Prescriptions' : t === 'orders' ? '📦 Orders' : '🔄 Refills'}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={styles.center}>Loading...</p>
        ) : (
          <>
            {/* Prescriptions */}
            {tab === 'prescriptions' && (
              <div style={styles.cardList}>
                {prescriptions.length === 0 ? (
                  <div style={styles.emptyState}>
                    <span style={styles.emptyIcon}>✅</span>
                    <p style={styles.emptyText}>No pending prescriptions</p>
                  </div>
                ) : prescriptions.map((p) => (
                  <div key={p.id} style={styles.card}>
                    <div style={styles.cardHeader}>
                      <span style={styles.cardId}>Prescription #{p.id}</span>
                      <span style={{ ...styles.badge, backgroundColor: statusColors[p.status]?.bg, color: statusColors[p.status]?.color }}>
                        {p.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.cardBody}>
                      <p style={styles.detail}>👤 Patient: <strong>{p.patient_name}</strong></p>
                      {p.medicine_name && <p style={styles.detail}>💊 Medicine: {p.medicine_name}</p>}
                      <p style={styles.detail}>📅 {new Date(p.created_at).toLocaleDateString()}</p>
                      <a href={`http://localhost:5000/uploads/${p.image_url}`} target="_blank" rel="noreferrer" style={styles.viewLink}>
                        👁️ View Prescription Image
                      </a>
                    </div>
                    {p.status === 'pending' && (
                      <div style={styles.actions}>
                        <button style={styles.approveBtn} onClick={() => reviewPrescription(p.id, 'approved')}>✅ Approve</button>
                        <button style={styles.rejectBtn} onClick={() => reviewPrescription(p.id, 'rejected')}>❌ Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Orders */}
            {tab === 'orders' && (
              <div style={styles.cardList}>
                {orders.length === 0 ? (
                  <div style={styles.emptyState}>
                    <span style={styles.emptyIcon}>📦</span>
                    <p style={styles.emptyText}>No orders found</p>
                  </div>
                ) : orders.map((o) => (
                  <div key={o.id} style={styles.card}>
                    <div style={styles.cardHeader}>
                      <span style={styles.cardId}>Order #{o.id}</span>
                      <span style={{ ...styles.badge, backgroundColor: statusColors[o.status]?.bg, color: statusColors[o.status]?.color }}>
                        {o.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.cardBody}>
                      <p style={styles.detail}>👤 Customer: <strong>{o.customer_name}</strong></p>
                      <p style={styles.detail}>💰 Total: <strong style={{ color: '#D85A30' }}>${o.total_amount}</strong></p>
                      <p style={styles.detail}>📅 {new Date(o.created_at).toLocaleDateString()}</p>
                    </div>
                    <div style={styles.actions}>
                      {['confirmed', 'processing', 'delivered', 'cancelled'].map((s) => (
                        <button
                          key={s}
                          style={{ ...styles.statusBtn, backgroundColor: statusColors[s]?.bg, color: statusColors[s]?.color, border: `1px solid ${statusColors[s]?.color}` }}
                          onClick={() => updateOrderStatus(o.id, s)}
                        >
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Refills */}
            {tab === 'refills' && (
              <div style={styles.cardList}>
                {refills.length === 0 ? (
                  <div style={styles.emptyState}>
                    <span style={styles.emptyIcon}>🔄</span>
                    <p style={styles.emptyText}>No refill requests</p>
                  </div>
                ) : refills.map((r) => (
                  <div key={r.id} style={styles.card}>
                    <div style={styles.cardHeader}>
                      <span style={styles.cardId}>Refill #{r.id}</span>
                      <span style={{ ...styles.badge, backgroundColor: statusColors[r.status]?.bg, color: statusColors[r.status]?.color }}>
                        {r.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.cardBody}>
                      <p style={styles.detail}>👤 Patient: <strong>{r.patient_name}</strong></p>
                      <p style={styles.detail}>📋 Prescription ID: {r.prescription_id}</p>
                      <p style={styles.detail}>📅 {new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                    {r.status === 'pending' && (
                      <div style={styles.actions}>
                        <button style={styles.approveBtn} onClick={() => reviewRefill(r.id, 'approved')}>✅ Approve</button>
                        <button style={styles.rejectBtn} onClick={() => reviewRefill(r.id, 'rejected')}>❌ Reject</button>
                      </div>
                    )}
                  </div>
                ))}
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
  topbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' },
  pageTitle: { fontSize: '1.6rem', color: '#4A1B0C', fontWeight: 'bold', margin: 0 },
  pageSubtitle: { color: '#993C1D', fontSize: '0.9rem', marginTop: '4px' },
  statsRow: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
  statPill: { backgroundColor: '#FAECE7', color: '#993C1D', padding: '0.4rem 0.85rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', border: '1px solid #F5C4B3' },
  tabs: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  tab: { padding: '0.6rem 1.25rem', backgroundColor: 'white', border: '1.5px solid #F5C4B3', borderRadius: '10px', color: '#993C1D', fontWeight: '500', fontSize: '0.9rem', cursor: 'pointer' },
  activeTab: { padding: '0.6rem 1.25rem', backgroundColor: '#D85A30', border: '1.5px solid #D85A30', borderRadius: '10px', color: 'white', fontWeight: '600', fontSize: '0.9rem', cursor: 'pointer' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  card: { backgroundColor: 'white', borderRadius: '14px', border: '0.5px solid #F5C4B3', padding: '1.25rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  cardId: { fontWeight: 'bold', color: '#4A1B0C', fontSize: '1rem' },
  badge: { padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' },
  cardBody: { display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' },
  detail: { color: '#993C1D', fontSize: '0.9rem', margin: 0 },
  viewLink: { color: '#D85A30', fontSize: '0.9rem', fontWeight: '500' },
  actions: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap', borderTop: '0.5px solid #F5C4B3', paddingTop: '1rem' },
  approveBtn: { padding: '0.5rem 1.2rem', backgroundColor: '#E8F5E9', color: '#2E7D32', border: '1px solid #2E7D32', borderRadius: '8px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' },
  rejectBtn: { padding: '0.5rem 1.2rem', backgroundColor: '#FFEBEE', color: '#C62828', border: '1px solid #C62828', borderRadius: '8px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' },
  statusBtn: { padding: '0.45rem 0.9rem', borderRadius: '8px', fontWeight: '500', fontSize: '0.8rem', cursor: 'pointer' },
  emptyState: { textAlign: 'center', padding: '3rem', backgroundColor: 'white', borderRadius: '14px', border: '0.5px solid #F5C4B3' },
  emptyIcon: { fontSize: '2.5rem', display: 'block', marginBottom: '0.75rem' },
  emptyText: { color: '#993C1D', fontSize: '1rem' },
  center: { textAlign: 'center', color: '#993C1D', marginTop: '3rem' },
};

export default PharmacistDashboard;