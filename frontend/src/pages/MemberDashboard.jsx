import { useEffect, useState } from 'react';
import { Calendar, Activity, ShoppingBag, CreditCard, Flame, QrCode, LogIn, LogOut, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { QRCodeSVG } from 'qrcode.react';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function MemberDashboard() {
  const [profile, setProfile] = useState(null);
  const [packages, setPackages] = useState([]);
  const [attendance, setAttendance] = useState({ chartData: [], isInside: false });
  const [showQR, setShowQR] = useState(false);

  const fetchData = async () => {
    try {
      const [profileRes, packagesRes, attendanceRes] = await Promise.all([
        api.get('/me'),
        api.get('/packages'),
        api.get('/attendance/stats')
      ]);
      setProfile(profileRes.data);
      setPackages(packagesRes.data);
      setAttendance(attendanceRes.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleQRScan = async () => {
    try {
      const res = await api.post('/attendance/toggle');
      Swal.fire({
        title: res.data.isInside ? 'Hoş Geldiniz!' : 'Görüşmek Üzere!',
        text: res.data.message,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
      setShowQR(false);
      fetchData(); // Grafikleri ve içeride olma durumunu güncelle
    } catch (error) {
      Swal.fire('Hata', 'Turnike işlemi başarısız.', 'error');
    }
  };

  const handleBuyPackage = async (pkg) => {
    const result = await Swal.fire({
      title: `${pkg.name}`,
      html: `Bu işlem cüzdanınızdan <b>${pkg.price} ₺</b> düşecektir. <br><br>Mevcut Bakiyeniz: <b>${profile.walletBalance} ₺</b>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4f46e5',
      confirmButtonText: 'Cüzdan ile Satın Al',
      cancelButtonText: 'İptal'
    });

    if (result.isConfirmed) {
      try {
        await api.post('/wallet/buy', { packageId: pkg.id });
        Swal.fire('Başarılı!', 'Paket cüzdan bakiyenizden ödenerek tanımlandı!', 'success');
        fetchData();
      } catch (error) {
        Swal.fire('İşlem Başarısız', error.response?.data?.error || 'Hata oluştu.', 'error');
      }
    }
  };

  if (!profile) return <div>Yükleniyor...</div>;
  const activeSub = profile.subscriptions?.[0];
  const isReportValid = profile.healthReportExpiry ? new Date(profile.healthReportExpiry) > new Date() : false;

  return (
    <div className="page-container">
      {/* Üst Kısım: Karşılama ve QR Butonu */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Hoş Geldin, {profile.firstName}!</h2>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <div style={{ background: '#f1f5f9', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', color: '#0f172a' }}>
            💳 Bakiye: {profile.walletBalance} ₺
          </div>
          <button 
            onClick={() => setShowQR(true)} 
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontSize: '16px', background: attendance.isInside ? '#ef4444' : '#10b981' }}
          >
            <QrCode size={20} /> Turnike QR {attendance.isInside ? '(Çıkış Yap)' : '(Giriş Yap)'}
          </button>
        </div>
      </div>
      
      <div className="dashboard-grid" style={{ marginBottom: '40px' }}>
        {/* Antrenman Grafiği */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <BarChart2 color="#4f46e5" size={28} />
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Son Antrenman Süreleri (Dakika)</h3>
          </div>
          {attendance.chartData.length > 0 ? (
            <div style={{ width: '100%', height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendance.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="gun" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} formatter={(value) => [`${value} dk`, 'Süre']} />
                  <Bar dataKey="Sure" radius={[4, 4, 0, 0]} barSize={40} fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              Henüz tamamlanmış bir antrenman kaydınız bulunmuyor.
            </div>
          )}
        </div>

        {/* Mevcut Abonelik */}
        <div className="card" style={{ borderTop: '4px solid #4f46e5', padding: '25px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}><Calendar color="#4f46e5" size={28} /><h3 style={{ margin: 0 }}>Mevcut Abonelik</h3></div>
          {activeSub && new Date(activeSub.endDate) > new Date() ? (
            <>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{activeSub.package.name}</p>
              <p style={{ color: '#64748b' }}>Bitiş Tarihi: <strong>{new Date(activeSub.endDate).toLocaleDateString()}</strong></p>
            </>
          ) : <p style={{ color: '#ef4444', fontWeight: 'bold' }}>Aktif paketiniz bulunmuyor.</p>}
        </div>
      </div>

      {/* Paket Satın Alma Alanı */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', color: '#0f172a' }}>
        <ShoppingBag size={24} color="#4f46e5" />
        <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Branşlar ve Üyelikler</h2>
      </div>
      
      <div className="dashboard-grid">
        {packages.map(pkg => (
          <div key={pkg.id} className="card" style={{ position: 'relative', display: 'flex', flexDirection: 'column', padding: '20px', border: pkg.isCampaign ? '2px solid #ef4444' : '1px solid #e2e8f0' }}>
            {pkg.isCampaign && (
              <span style={{ position: 'absolute', top: '-12px', right: '10px', background: '#ef4444', color: 'white', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '5px', alignItems: 'center' }}>
                <Flame size={14} /> KAMPANYA
              </span>
            )}
            <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', alignSelf: 'flex-start', marginBottom: '10px' }}>{pkg.branch}</span>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>{pkg.name}</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981', margin: '10px 0' }}>{pkg.price} ₺</p>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '20px' }}>Kullanım: {pkg.timeRange}</p>
            <button onClick={() => handleBuyPackage(pkg)} className="btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={18} /> Cüzdan ile Al
            </button>
          </div>
        ))}
      </div>

      {/* QR Kod Modalı */}
      {showQR && (
        <div className="modal-overlay" onClick={() => setShowQR(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h3 style={{ marginBottom: '10px' }}>Turnike QR Kodunuz</h3>
            <p style={{ color: '#64748b', marginBottom: '30px', fontSize: '14px' }}>Lütfen bu kodu turnikedeki okuyucuya gösterin.</p>
            
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', display: 'inline-block', marginBottom: '20px' }}>
              {/* Benzersiz bir QR data oluşturuyoruz */}
              <QRCodeSVG value={`GYMPRO-${profile.id}-${Date.now()}`} size={200} />
            </div>

            <button onClick={handleQRScan} className="btn-primary" style={{ width: '100%', padding: '15px', fontSize: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
              {attendance.isInside ? <LogOut size={20} /> : <LogIn size={20} />} 
              {attendance.isInside ? 'Çıkış Simülasyonu' : 'Giriş Simülasyonu'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}