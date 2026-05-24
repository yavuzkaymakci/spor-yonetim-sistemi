import { Link } from 'react-router-dom';
import { Home, Users, Dumbbell, User, LogOut, Wallet } from 'lucide-react';

export default function Navbar({ role }) {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  return (
    <nav className="navbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.2rem', marginRight: '20px' }}>💪 GymPro</span>
        
        {role === 'ADMIN' && (
          <>
            <Link to="/" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Home size={18}/> Ana Panel</Link>
            <Link to="/members" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Users size={18}/> Üyeler</Link>
            <Link to="/equipments" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Dumbbell size={18}/> Aletler & Bakım</Link>
          </>
        )}

        {role === 'MEMBER' && (
          <>
            <Link to="/my-profile" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><User size={18}/> Profilim</Link>
            <Link to="/wallet" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Wallet size={18}/> Cüzdanım</Link>
          </>
        )}
      </div>

      <button onClick={handleLogout} className="btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 15px' }}>
        <LogOut size={16} /> Çıkış Yap
      </button>
    </nav>
  );
}