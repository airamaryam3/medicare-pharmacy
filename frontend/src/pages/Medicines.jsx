import { useState, useEffect } from 'react';
import API from '../api/axios';
import MedicineCard from '../components/MedicineCard';

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await API.get('/medicines', { params });
      setMedicines(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMedicines(); }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>💊 Browse Medicines</h2>
        <p style={styles.subtitle}>Find and order the medicines you need</p>
      </div>
      <div style={styles.searchBar}>
        <input style={styles.input} type="text" placeholder="🔍 Search medicines..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchMedicines()} />
        <input style={styles.input} type="text" placeholder="Filter by category..." value={category} onChange={(e) => setCategory(e.target.value)} />
        <button style={styles.searchBtn} onClick={fetchMedicines}>Search</button>
        <button style={styles.clearBtn} onClick={() => { setSearch(''); setCategory(''); setTimeout(fetchMedicines, 0); }}>Clear</button>
      </div>
      {loading ? (
        <p style={styles.center}>Loading medicines...</p>
      ) : medicines.length === 0 ? (
        <p style={styles.center}>No medicines found.</p>
      ) : (
        <>
          <p style={styles.count}>{medicines.length} medicines found</p>
          <div style={styles.grid}>
            {medicines.map((med) => <MedicineCard key={med.id} medicine={med} />)}
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '1200px', margin: '0 auto', padding: '2rem' },
  header: { marginBottom: '2rem' },
  title: { fontSize: '1.8rem', color: '#4A1B0C', fontWeight: 'bold' },
  subtitle: { color: '#993C1D', marginTop: '0.4rem' },
  searchBar: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  input: { padding: '0.7rem 1rem', borderRadius: '10px', border: '1.5px solid #F5C4B3', fontSize: '0.95rem', backgroundColor: 'white', color: '#4A1B0C', minWidth: '200px', flex: 1 },
  searchBtn: { padding: '0.7rem 1.5rem', backgroundColor: '#D85A30', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600' },
  clearBtn: { padding: '0.7rem 1.5rem', backgroundColor: 'white', color: '#D85A30', border: '1.5px solid #D85A30', borderRadius: '10px', fontWeight: '600' },
  count: { color: '#993C1D', fontSize: '0.9rem', marginBottom: '1rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' },
  center: { textAlign: 'center', color: '#993C1D', marginTop: '4rem', fontSize: '1rem' },
};

export default Medicines;