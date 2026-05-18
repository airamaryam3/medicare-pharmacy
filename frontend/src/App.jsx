import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './routes/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Medicines from './pages/Medicines';
import Cart from './pages/Cart';
import UserDashboard from './pages/UserDashboard';
import Orders from './pages/Orders';
import Prescriptions from './pages/Prescriptions';
import Refills from './pages/Refills';
import PharmacistDashboard from './pages/PharmacistDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/medicines" element={<Medicines />} />

          {/* User Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute roles={['user']}><UserDashboard /></ProtectedRoute>
          } />
          <Route path="/cart" element={
            <ProtectedRoute roles={['user']}><Cart /></ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute roles={['user']}><Orders /></ProtectedRoute>
          } />
          <Route path="/prescriptions" element={
            <ProtectedRoute roles={['user']}><Prescriptions /></ProtectedRoute>
          } />
          <Route path="/refills" element={
            <ProtectedRoute roles={['user']}><Refills /></ProtectedRoute>
          } />

          {/* Pharmacist Routes */}
          <Route path="/pharmacist/dashboard" element={
            <ProtectedRoute roles={['pharmacist']}><PharmacistDashboard /></ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;