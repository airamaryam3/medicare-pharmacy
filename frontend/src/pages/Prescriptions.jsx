import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../api/axios';

const statusColors = {
  pending:  { bg: '#FFF3CD', color: '#856404', label: '⏳ Pending Review' },
  approved: { bg: '#D4EDDA', color: '#155724', label: '✅ Approved' },
  rejected: { bg: '#F8D7DA', color: '#721C24', label: '❌ Rejected' },
};

const Prescriptions = () => {
  const [searchParams] = useSearchParams();
  const prefillMedicineId = searchParams.get('medicine_id') || '';
  const prefillMedicineName = searchParams.get('name') || '';

  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [medicineId, setMedicineId] = useState(prefillMedicineId);
  const [uploading, setUploading] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      const res = await API.get('/prescriptions/mine');
      setPrescriptions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPrescriptions(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('prescription', file);
      if (medicineId) formData.append('medicine_id', medicineId);
      await API.post('/prescriptions/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Prescription uploaded! Your order will be placed automatically once the pharmacist approves it.');
      setFile(null);
      fetchPrescriptions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, status) => {
    if (status === 'approved') return toast.error('Cannot delete an approved prescription');
    if (!window.confirm('Are you sure you want to delete this prescription?')) return;
    try {
      await API.delete(`/prescriptions/${id}`);
      toast.success('Prescription deleted');
      fetchPrescriptions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>📋 My Prescriptions</h2>
      <p style={styles.subtitle}>
        Upload your doctor's prescription. Once a pharmacist approves it, your order will be placed automatically.
      </p>

      <div style={styles.uploadCard}>
        <h3 style={styles.uploadTitle}>
          {prefillMedicineName ? `Upload Prescription for ${prefillMedicineName}` : 'Upload New Prescription'}
        </h3>
        <form onSubmit={handleUpload} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Medicine ID {prefillMedicineName && `(${prefillMedicineName})`}</label>
            <input style={styles.input} type="number" value={medicineId} onChange={(e) => setMedicineId(e.target.value)} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Prescription File (JPG, PNG or PDF, max 5MB)</label>
            <input style={styles.input} type="file" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files[0])} />
          </div>
          <button style={styles.button} type="submit" disabled={uploading}>
            {uploading ? 'Uploading...' : '⬆️ Upload Prescription'}
          </button>
        </form>
      </div>

      {loading ? (
        <p style={styles.center}>Loading...</p>
      ) : prescriptions.length === 0 ? (
        <p style={styles.center}>No prescriptions uploaded yet.</p>
      ) : (
        prescriptions.map((p) => {
          const s = statusColors[p.status] || statusColors.pending;
          return (
            <div key={p.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div style={styles.cardHeaderLeft}>
                  <span style={styles.cardId}>Prescription #{p.id}</span>
                  <span style={{ ...styles.statusBadge, backgroundColor: s.bg, color: s.color }}>
                    {s.label}
                  </span>
                </div>
                {p.status !== 'approved' && (
                  <button style={styles.deleteBtn} onClick={() => handleDelete(p.id, p.status)}>
                    🗑️ Delete
                  </button>
                )}
              </div>

              {p.image_url && !p.image_url.endsWith('.pdf') && (
                <img src={`http://localhost:5000/uploads/${p.image_url}`} alt="Prescription" style={styles.previewImg} />
              )}
              {p.image_url && p.image_url.endsWith('.pdf') && (
                <a href={`http://localhost:5000/uploads/${p.image_url}`} target="_blank" rel="noreferrer" style={styles.pdfLink}>
                  📄 View PDF Prescription
                </a>
              )}

              {p.medicine_name && <p style={styles.detail}>💊 Medicine: <strong>{p.medicine_name}</strong></p>}
              {p.status === 'approved' && <p style={styles.approvedNote}>✅ Your order has been placed automatically.</p>}
              {p.status === 'rejected' && <p style={styles.rejectedNote}>❌ Rejected — please upload a valid prescription.</p>}
              {p.status === 'pending' && <p style={styles.pendingNote}>⏳ Waiting for pharmacist review. Order will auto-place on approval.</p>}
              {p.notes && <p style={styles.notes}>📝 Pharmacist note: {p.notes}</p>}
              {p.reviewed_by_name && <p style={styles.detail}>👨‍⚕️ Reviewed by: {p.reviewed_by_name}</p>}
              <p style={styles.date}>📅 Uploaded: {new Date(p.created_at).toLocaleDateString()}</p>
            </div>
          );
        })
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '2rem' },
  title: { color: '#4A1B0C', fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '0.4rem' },
  subtitle: { color: '#993C1D', fontSize: '0.9rem', marginBottom: '1.5rem' },
  uploadCard: { backgroundColor: 'white', borderRadius: '14px', padding: '1.5rem', border: '0.5px solid #F5C4B3', marginBottom: '1.25rem' },
  uploadTitle: { color: '#4A1B0C', fontWeight: 'bold', fontSize: '1rem', marginBottom: '1rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.3rem' },
  label: { fontSize: '0.82rem', fontWeight: '600', color: '#4A1B0C' },
  input: { padding: '0.75rem 1rem', borderRadius: '10px', border: '1.5px solid #F5C4B3', fontSize: '0.95rem', backgroundColor: '#FFF8F6', color: '#4A1B0C', outline: 'none' },
  button: { padding: '0.8rem', backgroundColor: '#B84820', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', fontSize: '0.95rem', cursor: 'pointer' },
  card: { backgroundColor: 'white', borderRadius: '14px', padding: '1.25rem', border: '0.5px solid #F5C4B3', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardHeaderLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' },
  cardId: { fontWeight: 'bold', color: '#4A1B0C', fontSize: '0.95rem' },
  statusBadge: { padding: '0.3rem 0.85rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' },
  deleteBtn: { padding: '0.35rem 0.85rem', backgroundColor: '#FFEBEE', color: '#C62828', border: '1px solid #C62828', borderRadius: '8px', fontWeight: '600', fontSize: '0.8rem', cursor: 'pointer' },
  previewImg: { width: '100%', maxWidth: '320px', borderRadius: '10px', border: '1px solid #F5C4B3', marginTop: '0.5rem' },
  pdfLink: { color: '#B84820', fontWeight: '600', fontSize: '0.9rem' },
  detail: { color: '#4A1B0C', fontSize: '0.88rem' },
  approvedNote: { color: '#155724', backgroundColor: '#D4EDDA', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '600' },
  rejectedNote: { color: '#721C24', backgroundColor: '#F8D7DA', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '600' },
  pendingNote: { color: '#856404', backgroundColor: '#FFF3CD', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem' },
  notes: { color: '#993C1D', fontSize: '0.88rem', fontStyle: 'italic' },
  date: { color: '#F0997B', fontSize: '0.82rem' },
  center: { textAlign: 'center', color: '#993C1D', marginTop: '2rem' },
};

export default Prescriptions;