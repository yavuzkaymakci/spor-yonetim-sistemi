import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function Register() {
  const [formData, setFormData] = useState({ 
    firstName: '', lastName: '', email: '', password: '', phone: '', healthReportExpiry: '' 
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/auth/register', formData);
      Swal.fire({
        title: 'Harika!',
        text: 'Kaydınız başarıyla oluşturuldu. Giriş yapabilirsiniz.',
        icon: 'success',
        confirmButtonColor: '#4f46e5'
      });
      navigate('/login');
    } catch (error) {
      Swal.fire({
        title: 'Kayıt Başarısız',
        text: error.response?.data?.error || "Lütfen bilgilerinizi kontrol edin.",
        icon: 'error',
        confirmButtonColor: '#4f46e5'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* SOL: Şaşaalı ve Kavisli Sidebar */}
      <div className="auth-sidebar" style={{ position: 'relative' }}>
        <div className="sidebar-content" style={{ padding: '60px' }}>
          <div className="brand-pill">GymPro System 2026</div>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '900', lineHeight: '1', marginBottom: '20px' }}>
            Geleceğe <br/> 
            <span style={{ 
              background: 'linear-gradient(to right, #818cf8, #c084fc)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent' 
            }}>Adım At</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#94a3b8', maxWidth: '350px', marginBottom: '50px' }}>
            GymPro ailesine katılarak üyelerinizle aranızdaki bağı güçlendirin. Modern arayüz, sınırsız imkanlar.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ color: '#fff', marginBottom: '5px' }}>🚀 Hızlı Kayıt</h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Dakikalar içinde aktif ol</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <h4 style={{ color: '#fff', marginBottom: '5px' }}>📊 Analiz</h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>İstatistikleri anlık izle</p>
            </div>
          </div>
        </div>
      </div>

      {/* SAĞ: Hareketli Geçişli Form Alanı */}
      <div className="auth-form-container">
        <form onSubmit={handleRegister} className="modern-auth-card" style={{ 
          marginLeft: '-40px',
          border: '1px solid #e0e7ff',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.8rem', color: '#0f172a', fontWeight: '800' }}>Üyelik Formu</h2>
            <div style={{ width: '40px', height: '3px', background: 'linear-gradient(to right, #4f46e5, #818cf8)', margin: '10px auto', borderRadius: '2px' }}></div>
          </div>

          <div style={{ display: 'flex', gap: '15px', width: '100%' }}>
            <div className="input-group">
              <label>Ad</label>
              <input name="firstName" required className="modern-input" onChange={handleChange} placeholder="Adınız" />
            </div>
            <div className="input-group">
              <label>Soyad</label>
              <input name="lastName" required className="modern-input" onChange={handleChange} placeholder="Soyadınız" />
            </div>
          </div>

          <div className="input-group">
            <label>E-posta</label>
            <input name="email" type="email" required className="modern-input" onChange={handleChange} placeholder="ornek@mail.com" />
          </div>

          <div className="input-group">
            <label>Şifre</label>
            <input name="password" type="password" required className="modern-input" onChange={handleChange} placeholder="••••••••" />
          </div>

          <div style={{ display: 'flex', gap: '15px', width: '100%' }}>
            <div className="input-group">
              <label>Telefon</label>
              <input name="phone" className="modern-input" onChange={handleChange} placeholder="5XX XXX XXXX" />
            </div>
            <div className="input-group">
              <label>Sağlık Raporu</label>
              <input name="healthReportExpiry" type="date" required className="modern-input" onChange={handleChange} />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ 
              width: '100%', padding: '16px', borderRadius: '14px', marginTop: '20px', 
              fontSize: '1rem', fontWeight: '700', letterSpacing: '0.5px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.39)' 
            }}
            disabled={isLoading}
          >
            {isLoading ? 'İŞLENİYOR...' : 'KAYDI TAMAMLA'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '0.9rem', color: '#64748b' }}>
            Zaten hesabınız var mı? <Link to="/login" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>Giriş Yapın</Link>
          </p>
        </form>
      </div>
    </div>
  );
}