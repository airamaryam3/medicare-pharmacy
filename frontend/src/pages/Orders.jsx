import { useState, useEffect } from 'react';
import API from '../api/axios';

const statusColors = {
  pending: '#f6ad55',
  confirmed: '#4299e1',
  processing: '#9f7aea',
  delivered: '#48bb78',
  cancelled: '#fc8181',
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await API.get('/orders/mine');
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <p style={styles.center}>Loading orders...</p>;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📦 My Orders</h2>
      {orders.length === 0 ? (
        <p style={styles.center}>No orders yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order.id} style={styles.card}>
            <div style={styles.header}>
              <span style={styles.orderId}>Order #{order.id}</span>
              <span style={{ ...styles.status, backgroundColor: statusColors[order.status] }}>
                {order.status.toUpperCase()}
              </span>
            </div>
            <p style={styles.date}>📅 {new Date(order.created_at).toLocaleDateString()}</p>
            <div style={styles.items}>
              {order.items?.map((item) => (
                <div key={item.id} style={styles.item}>
                  <span>{item.name}</span>
                  <span>x{item.quantity} — ${item.price}</span>
                </div>
              ))}
            </div>
            <div style={styles.total}>
              Total: <strong style={styles.totalAmount}>${order.total_amount}</strong>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '2rem' },
  title: { color: '#2d3748', marginBottom: '1.5rem' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' },
  orderId: { fontWeight: 'bold', color: '#2d3748', fontSize: '1.1rem' },
  status: { padding: '0.3rem 0.8rem', borderRadius: '20px', color: 'white', fontSize: '0.8rem', fontWeight: 'bold' },
  date: { color: '#a0aec0', fontSize: '0.85rem', margin: '0.5rem 0' },
  items: { borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '0.5rem' },
  item: { display: 'flex', justifyContent: 'space-between', color: '#4a5568', padding: '0.3rem 0' },
  total: { borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '0.5rem', textAlign: 'right', color: '#4a5568' },
  totalAmount: { color: '#48bb78', fontSize: '1.2rem' },
  center: { textAlign: 'center', color: '#718096', marginTop: '3rem' },
};

export default Orders;