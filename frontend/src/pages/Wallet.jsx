import { useState, useEffect } from 'react';
import { Wallet as WalletIcon, CreditCard, PlusCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function Wallet() {
  const [profile, setProfile] = useState(null);
  const [loadAmount, setLoadAmount] = useState('');

  const fetchProfile = async () => {
    try {
      const res = await api.get('/me');
      setProfile(res.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleLoadBalance = async (e) => {
    e.preventDefault();
    if (!loadAmount || loadAmount <= 0) return Swal.fire('Hata', 'Geçerli bir tutar girin.', 'error');

    const result = await Swal.fire({
      title: 'Emin misiniz?',
      html: `Cüzdanınıza <b>${loadAmount} ₺</b> yüklenecektir. Onaylıyor musunuz?`,
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Evet, Yükle',
      cancelButtonText: 'İptal'
    });

    if (result.isConfirmed) {
      try {
        await api.post('/wallet/load', { amount: loadAmount });
        Swal.fire('Başarılı', `${loadAmount} ₺ bakiyenize eklendi.`, 'success');
        setLoadAmount('');
        fetchProfile();
      } catch (error) {
        Swal.fire('Hata', 'Bakiye yüklenemedi.', 'error');
      }
    }
  };

  if (!profile) return <div>Yükleniyor...</div>;

  return (
    <div className="page-container">
      <h2 className="page-title">GymPro Cüzdanım</h2>

      <div className="dashboard-grid">
        <div className="card" style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <WalletIcon size={32} />
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'white' }}>Mevcut Bakiye</h3>
          </div>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: 0 }}>{profile.walletBalance} ₺</p>
          <p style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '10px' }}>GymPro içerisindeki tüm harcamalarınızda kullanabilirsiniz.</p>
        </div>

        <form onSubmit={handleLoadBalance} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#0f172a' }}>
            <CreditCard size={24} color="#10b981" />
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Bakiye Yükle</h3>
          </div>
          
          <div className="input-group">
            <label>Yüklenecek Tutar (₺)</label>
            <input type="number" required className="modern-input" value={loadAmount} onChange={e => setLoadAmount(e.target.value)} placeholder="Örn: 1500" />
          </div>

          <div className="input-group">
            <label>Ödeme Yöntemi</label>
            <select className="modern-input">
              <option>Kredi Kartı / Banka Kartı</option>
              <option>Havale / EFT</option>
            </select>
          </div>

          <button type="submit" className="btn-success" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '12px', marginTop: '10px' }}>
            <PlusCircle size={20} /> Onayla ve Yükle
          </button>
        </form>
      </div>
    </div>
  );
}