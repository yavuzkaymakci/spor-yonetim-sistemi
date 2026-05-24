import { useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.user.role);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      window.location.href = res.data.user.role === 'ADMIN' ? '/' : '/my-profile';
    } catch (error) {
      Swal.fire({ title: 'Giriş Başarısız', text: error.response?.data?.error || "Bilgilerinizi kontrol edin.", icon: 'error', confirmButtonColor: '#4f46e5' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* SOL: Şaşaalı Sidebar */}
      <div className="auth-sidebar">
        <div className="sidebar-content">
          <div className="brand-pill">GymPro System 2026</div>
          <h1 style={{ fontSize: '4rem', fontWeight: '900', lineHeight: '1', marginBottom: '20px' }}>
            Fitness <br/> 
            <span style={{ background: 'linear-gradient(to right, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Management</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: '400px', marginBottom: '40px' }}>
            Salonunuzu verilerle yönetin, üyelerinizin gelişimini grafiklerle takip edin.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ color: '#fff', marginBottom: '5px' }}>🚀 %98 Başarı</h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Operasyonel verimlilik</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ color: '#fff', marginBottom: '5px' }}>🔒 Kurumsal Güven</h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Uçtan uca şifreli veri</p>
            </div>
          </div>
        </div>
      </div>

      {/* SAĞ: Hareketli Geçişli Form Alanı */}
      <div className="auth-form-container">
        <form onSubmit={handleLogin} className="modern-auth-card" style={{ 
          border: '1px solid #e0e7ff',
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ marginBottom: '35px', textAlign: 'center' }}>
            <div style={{ width: '50px', height: '50px', background: '#4f46e5', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px auto', boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.3)' }}>
              <span style={{ fontSize: '20px' }}>🔐</span>
            </div>
            <h2 style={{ fontSize: '1.8rem', color: '#0f172a', fontWeight: '800' }}>Hoş Geldiniz</h2>
            <div style={{ width: '40px', height: '3px', background: 'linear-gradient(to right, #4f46e5, #818cf8)', margin: '10px auto', borderRadius: '2px' }}></div>
          </div>

          <div className="input-group">
            <label>E-posta Adresi</label>
            <input type="email" required className="modern-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="adiniz@email.com" />
          </div>

          <div className="input-group">
            <label>Şifre</label>
            <input type="password" required className="modern-input" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </div>

          <button 
            type="submit" className="btn-primary" 
            style={{ 
              width: '100%', padding: '16px', borderRadius: '14px', marginTop: '20px', 
              fontSize: '1rem', fontWeight: '700', letterSpacing: '0.5px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.39)' 
            }}
            disabled={isLoading}
          >
            {isLoading ? 'GİRİŞ YAPILIYOR...' : 'GİRİŞ YAP'}
          </button>

          <div style={{ marginTop: '25px', textAlign: 'center' }}>
            <Link to="/register" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none', fontSize: '0.9rem' }}>
              Hesabınız yok mu? Hemen kayıt olun.
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}