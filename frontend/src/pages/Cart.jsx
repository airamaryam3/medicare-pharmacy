import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../api/axios';

const Cart = () => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderingId, setOrderingId] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const [cartRes, rxRes] = await Promise.all([
        API.get('/cart'),
        API.get('/prescriptions/mine'),
      ]);
      setCart(cartRes.data);
      setPrescriptions(rxRes.data);
    } catch (err) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (medicineId) => {
    try {
      await API.delete(`/cart/${medicineId}`);
      toast.success('Item removed');
      fetchCart();
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const getRxStatus = (medicineId, requiresPrescription) => {
    if (!requiresPrescription) return 'none';
    const rx = prescriptions.find(p => Number(p.medicine_id) === Number(medicineId));
    if (!rx) return 'not_uploaded';
    return rx.status;
  };

  const placeSingleOrder = async (item) => {
    setOrderingId(item.medicine_id);
    try {
      await API.post('/orders/single', {
        medicine_id: item.medicine_id,
        quantity: item.quantity,
      });
      toast.success(`Order placed for ${item.name}!`);
      fetchCart();
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setOrderingId(null);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  if (loading) return <p style={styles.center}>Loading cart...</p>;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🛒 My Cart</h2>
      {cart.items.length === 0 ? (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>🛒</span>
          <h3 style={styles.emptyText}>Your cart is empty</h3>
          <p style={styles.emptyDesc}>Browse medicines and add items to your cart</p>
        </div>
      ) : (
        cart.items.map((item) => {
          const rxStatus = getRxStatus(item.medicine_id, item.requires_prescription);
          const isBlocked = rxStatus === 'not_uploaded' || rxStatus === 'pending' || rxStatus === 'rejected';
          const isOrdering = orderingId === item.medicine_id;

          return (
            <div key={item.medicine_id} style={styles.item}>

              {/* Main row: icon + name + qty + price + remove + place order */}
              <div style={styles.mainRow}>
                <div style={styles.itemIcon}>💊</div>
                <div style={styles.itemInfo}>
                  <h3 style={styles.itemName}>{item.name}</h3>
                  <p style={styles.itemDetail}>Qty: {item.quantity} × ${item.price}</p>
                </div>
                <span style={styles.itemSubtotal}>${item.subtotal}</span>
                <button style={styles.removeBtn} onClick={() => removeItem(item.medicine_id)}>✕</button>
                <button
                  style={isBlocked ? styles.orderBtnSmallDisabled : styles.orderBtnSmall}
                  disabled={isBlocked || isOrdering}
                  onClick={() => placeSingleOrder(item)}
                >
                  {isOrdering ? '...' : isBlocked ? '🔒' : '✅ Place Order'}
                </button>
              </div>

              {/* Prescription status row below */}
              {rxStatus === 'not_uploaded' && (
                <div style={styles.rxRow}>
                  <span style={styles.rxWarning}>📋 Prescription required</span>
                  <Link
                    to={`/prescriptions?medicine_id=${item.medicine_id}&name=${encodeURIComponent(item.name)}`}
                    style={styles.rxUploadBtn}
                  >
                    Upload Prescription →
                  </Link>
                </div>
              )}
              {rxStatus === 'pending' && (
                <div style={styles.rxRow}>
                  <span style={styles.rxPending}>⏳ Under review — order auto-places when approved</span>
                </div>
              )}
              {rxStatus === 'rejected' && (
                <div style={styles.rxRow}>
                  <span style={styles.rxRejected}>❌ Rejected — </span>
                  <Link
                    to={`/prescriptions?medicine_id=${item.medicine_id}&name=${encodeURIComponent(item.name)}`}
                    style={styles.rxUploadBtn}
                  >
                    Upload a new one →
                  </Link>
                </div>
              )}
              {rxStatus === 'approved' && (
                <span style={styles.rxApproved}>✅ Prescription approved</span>
              )}

            </div>
          );
        })
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '2rem' },
  title: { fontSize: '1.8rem', color: '#4A1B0C', fontWeight: 'bold', marginBottom: '1.5rem' },
  item: { backgroundColor: 'white', padding: '1.25rem', borderRadius: '12px', border: '0.5px solid #F5C4B3', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  mainRow: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  itemIcon: { fontSize: '1.5rem', backgroundColor: '#FAECE7', borderRadius: '10px', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemInfo: { flex: 1 },
  itemName: { color: '#4A1B0C', fontWeight: 'bold', fontSize: '0.95rem', margin: 0 },
  itemDetail: { color: '#993C1D', fontSize: '0.82rem', marginTop: '2px' },
  itemSubtotal: { fontWeight: 'bold', color: '#D85A30', fontSize: '1rem', flexShrink: 0 },
  removeBtn: { padding: '0.3rem 0.6rem', backgroundColor: '#FAECE7', color: '#D85A30', border: '1px solid #F5C4B3', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', flexShrink: 0 },
  orderBtnSmall: { padding: '0.4rem 0.9rem', backgroundColor: '#B84820', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '0.82rem', cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap' },
  orderBtnSmallDisabled: { padding: '0.4rem 0.9rem', backgroundColor: '#F5C4B3', color: '#993C1D', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '0.82rem', cursor: 'not-allowed', flexShrink: 0, whiteSpace: 'nowrap' },
  rxRow: { display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingLeft: '54px' },
  rxWarning: { fontSize: '0.78rem', color: '#856404', backgroundColor: '#FFF3CD', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '600' },
  rxPending: { fontSize: '0.78rem', color: '#856404', backgroundColor: '#FFF3CD', padding: '0.25rem 0.6rem', borderRadius: '6px' },
  rxRejected: { fontSize: '0.78rem', color: '#721C24', backgroundColor: '#F8D7DA', padding: '0.25rem 0.6rem', borderRadius: '6px' },
  rxApproved: { fontSize: '0.78rem', color: '#155724', backgroundColor: '#D4EDDA', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '600', display: 'inline-block', marginLeft: '54px' },
  rxUploadBtn: { fontSize: '0.78rem', color: '#B84820', fontWeight: '700', textDecoration: 'underline' },
  emptyState: { textAlign: 'center', padding: '4rem 2rem', backgroundColor: 'white', borderRadius: '14px', border: '0.5px solid #F5C4B3' },
  emptyIcon: { fontSize: '3rem', display: 'block', marginBottom: '1rem' },
  emptyText: { color: '#4A1B0C', fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem' },
  emptyDesc: { color: '#993C1D', fontSize: '0.9rem' },
  center: { textAlign: 'center', color: '#993C1D', marginTop: '3rem' },
};

export default Cart;