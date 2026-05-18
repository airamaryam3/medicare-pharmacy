import { useState, useEffect } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const MedicineCard = ({ medicine }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hasApprovedRx, setHasApprovedRx] = useState(false);

  useEffect(() => {
    if (user && user.role === 'user' && medicine.requires_prescription) {
      API.get('/prescriptions/mine').then((res) => {
        const approved = res.data.some(
          (p) => p.medicine_id === medicine.id && p.status === 'approved'
        );
        setHasApprovedRx(approved);
      }).catch(() => {});
    }
  }, [user, medicine]);

  const addToCart = async () => {
    if (!user) return toast.error('Please login first');
    if (user.role !== 'user') return toast.error('Only customers can add to cart');
    if (medicine.requires_prescription && !hasApprovedRx) {
      return toast.error('You need an approved prescription for this medicine.');
    }
    try {
      await API.post('/cart', { medicine_id: medicine.id, quantity: 1 });
      toast.success(`${medicine.name} added to cart!`);
      navigate('/cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const isBlocked = medicine.requires_prescription && user?.role === 'user' && !hasApprovedRx;

  return (
    <div style={styles.card}>
      <div style={styles.topRow}>
        <span style={medicine.requires_prescription ? styles.rxBadge : styles.otcBadge}>
          {medicine.requires_prescription ? '📋 Rx Required' : '✅ OTC'}
        </span>
        <span style={styles.category}>{medicine.category}</span>
      </div>
      <h3 style={styles.name}>{medicine.name}</h3>
      <p style={styles.description}>{medicine.description}</p>
      {isBlocked && (
        <p style={styles.rxWarning}>⚠️ Upload an approved prescription to order this medicine</p>
      )}
      <div style={styles.footer}>
        <div>
          <span style={styles.price}>${medicine.price}</span>
          <span style={styles.stock}>Stock: {medicine.stock}</span>
        </div>
        <button
          style={medicine.stock === 0 || isBlocked ? styles.buttonDisabled : styles.button}
          onClick={addToCart}
          disabled={medicine.stock === 0 || isBlocked}
        >
          {medicine.stock === 0 ? 'Out of Stock' : isBlocked ? '🔒 Rx Needed' : '🛒 Add'}
        </button>
      </div>
    </div>
  );
};

const styles = {
  card: { backgroundColor: 'white', borderRadius: '14px', padding: '1.25rem', border: '0.5px solid #F5C4B3', display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  rxBadge: { backgroundColor: '#FAECE7', color: '#993C1D', padding: '0.25rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', border: '1px solid #F5C4B3' },
  otcBadge: { backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '0.25rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' },
  category: { fontSize: '0.75rem', color: '#D85A30', fontWeight: '500' },
  name: { color: '#4A1B0C', fontSize: '1rem', fontWeight: 'bold' },
  description: { color: '#993C1D', fontSize: '0.85rem', lineHeight: 1.5, flexGrow: 1 },
  rxWarning: { fontSize: '0.78rem', color: '#993C1D', backgroundColor: '#FAECE7', padding: '0.4rem 0.75rem', borderRadius: '8px', border: '1px solid #F5C4B3' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' },
  price: { color: '#D85A30', fontWeight: 'bold', fontSize: '1.1rem', marginRight: '0.75rem' },
  stock: { fontSize: '0.8rem', color: '#F0997B' },
  button: { padding: '0.5rem 1rem', backgroundColor: '#D85A30', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' },
  buttonDisabled: { padding: '0.5rem 1rem', backgroundColor: '#F5C4B3', color: '#993C1D', border: 'none', borderRadius: '8px', fontSize: '0.85rem', cursor: 'not-allowed' },
};

export default MedicineCard;