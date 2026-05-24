import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Equipments from './pages/Equipments';
import Login from './pages/Login';
import Register from './pages/Register';
import MemberDashboard from './pages/MemberDashboard';
import Wallet from './pages/Wallet';

export default function App() {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  return (
    <Router>
      {/* Sadece giriş yapmış kullanıcılara Navbar göster ve rol bilgisini yolla */}
      {token && <Navbar role={role} />}
      
      <Routes>
        {/* Giriş ve Kayıt (Eğer zaten giriş yapılıysa rolüne göre içeri at) */}
        <Route path="/login" element={!token ? <Login /> : (role === 'ADMIN' ? <Navigate to="/" /> : <Navigate to="/my-profile" />)} />
        <Route path="/register" element={!token ? <Register /> : (role === 'ADMIN' ? <Navigate to="/" /> : <Navigate to="/my-profile" />)} />

        {/* ADMIN Sayfaları */}
        <Route path="/" element={token && role === 'ADMIN' ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/members" element={token && role === 'ADMIN' ? <Members /> : <Navigate to="/login" />} />
        <Route path="/equipments" element={token && role === 'ADMIN' ? <Equipments /> : <Navigate to="/login" />} />

        {/* Sadece Normal ÜYE (MEMBER) Sayfası */}
        <Route path="/my-profile" element={token && role === 'MEMBER' ? <MemberDashboard /> : <Navigate to="/login" />} />
        <Route path="/wallet" element={token && role === 'MEMBER' ? <Wallet /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}