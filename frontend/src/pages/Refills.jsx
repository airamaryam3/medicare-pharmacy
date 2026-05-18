import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import API from '../api/axios';

const statusColors = {
  pending:  { bg: '#FFF3CD', color: '#856404' },
  approved: { bg: '#D4EDDA', color: '#155724' },
  rejected: { bg: '#F8D7DA', color: '#721C24' },
};

const Refills = () => {
  const [refills, setRefills] = useState([]);
  const [approvedPrescriptions, setApprovedPrescriptions] = useState([]);
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [refillRes, rxRes] = await Promise.all([
        API.get('/refills/mine'),
        API.get('/prescriptions/mine'),
      ]);
      setRefills(refillRes.data);
      const approved = rxRes.data.filter(p => p.status === 'approved');
      setApprovedPrescriptions(approved);
      if (approved.length > 0) setSelectedPrescriptionId(approved[0].id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!selectedPrescriptionId) return toast.error('Please select a prescription');
    setSubmitting(true);
    try {
      await API.post('/refills', { prescription_id: selectedPrescriptionId });
      toast.success('Refill requested successfully!');
      setSelectedPrescriptionId(approvedPrescriptions[0]?.id || '');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request refill');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🔄 Refill Requests</h2>

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Request a Refill</h3>

        {approvedPrescriptions.length === 0 ? (
          <p style={styles.noRx}>You have no approved prescriptions to refill. Once a pharmacist approves your prescription it will appear here.</p>
        ) : (
          <form onSubmit={handleRequest} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Select Prescription</label>
              <select
                style={styles.input}
                value={selectedPrescriptionId}
                onChange={(e) => setSelectedPrescriptionId(e.target.value)}
              >
                {approvedPrescriptions.map(p => (
                  <option key={p.id} value={p.id}>
                    #{p.id} — {p.medicine_name || 'Medicine'} (approved {new Date(p.updated_at || p.created_at).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
            <button style={styles.button} type="submit" disabled={submitting}>
              {submitting ? 'Requesting...' : '🔄 Request Refill'}
            </button>
          </form>
        )}
      </div>

      <h3 style={styles.subtitle}>My Refill History</h3>
      {loading ? (
        <p style={styles.center}>Loading...</p>
      ) : refills.length === 0 ? (
        <p style={styles.center}>No refill requests yet.</p>
      ) : (
        refills.map((r) => {
          const s = statusColors[r.status] || statusColors.pending;
          return (
            <div key={r.id} style={styles.refillCard}>
              <div style={styles.header}>
                <span style={styles.id}>Refill #{r.id}</span>
                <span style={{ ...styles.status, backgroundColor: s.bg, color: s.color }}>
                  {r.status.toUpperCase()}
                </span>
              </div>
              <p style={styles.detail}>📋 Prescription ID: {r.prescription_id}</p>
              {r.medicine_name && <p style={styles.detail}>💊 Medicine: <strong>{r.medicine_name}</strong></p>}
              {r.notes && <p style={styles.notes}>📝 {r.notes}</p>}
              {r.reviewed_by_name && <p style={styles.detail}>👨‍⚕️ Reviewed by: {r.reviewed_by_name}</p>}
              <p style={styles.date}>📅 {new Date(r.created_at).toLocaleDateString()}</p>
            </div>
          );
        })
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '2rem' },
  title: { color: '#4A1B0C', fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '1.5rem' },
  card: { backgroundColor: 'white', borderRadius: '14px', padding: '1.5rem', border: '0.5px solid #F5C4B3', marginBottom: '2rem' },
  cardTitle: { color: '#4A1B0C', fontWeight: 'bold', fontSize: '1rem', marginBottom: '1rem' },
  noRx: { color: '#993C1D', fontSize: '0.88rem', backgroundColor: '#FAECE7', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #F5C4B3' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.35rem' },
  label: { fontSize: '0.82rem', fontWeight: '600', color: '#4A1B0C' },
  input: { padding: '0.75rem 1rem', borderRadius: '10px', border: '1.5px solid #F5C4B3', fontSize: '0.95rem', backgroundColor: '#FFF8F6', color: '#4A1B0C', outline: 'none' },
  button: { padding: '0.75rem 1.5rem', backgroundColor: '#B84820', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem', alignSelf: 'flex-start' },
  subtitle: { color: '#4A1B0C', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '1rem' },
  refillCard: { backgroundColor: 'white', borderRadius: '14px', padding: '1.25rem', border: '0.5px solid #F5C4B3', marginBottom: '1rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' },
  id: { fontWeight: 'bold', color: '#4A1B0C' },
  status: { padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' },
  detail: { color: '#4A1B0C', margin: '0.3rem 0', fontSize: '0.88rem' },
  notes: { color: '#993C1D', fontStyle: 'italic', margin: '0.3rem 0', fontSize: '0.88rem' },
  date: { color: '#F0997B', fontSize: '0.82rem' },
  center: { textAlign: 'center', color: '#993C1D', marginTop: '2rem' },
};

export default Refills;