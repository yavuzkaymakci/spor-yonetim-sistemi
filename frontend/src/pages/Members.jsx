import { useState, useEffect } from 'react';
import { Trash2, Edit, Eye, X, Calendar, Activity, Wallet, BarChart2, Search, Mail, Phone } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingMember, setEditingMember] = useState(null);
  const [viewingMember, setViewingMember] = useState(null);

  const fetchData = () => {
    api.get('/members').then(res => setMembers(res.data)).catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Kalıcı Olarak Silinecek',
      text: "Bu üyeyi ve tüm geçmiş antrenman kayıtlarını siliyorsunuz. Onaylıyor musunuz?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#e2e8f0',
      confirmButtonText: 'Evet, Sil',
      cancelButtonText: '<span style="color:#0f172a">İptal</span>'
    });

    if (result.isConfirmed) {
      try {
        // Backend'deki yeni silme rotasına uygun çağrı
        await api.delete(`/api/members/${id}`);
        fetchData();
        Swal.fire('Silindi!', 'Üye sistemden kaldırıldı.', 'success');
      } catch (error) { 
        console.error(error);
        Swal.fire('Hata', 'İşlem başarısız.', 'error'); 
      }
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      // Backend'in beklediği sadece düzenlenebilir alanları gönderiyoruz
      const { id, firstName, lastName, phone, email } = editingMember;
      await api.put(`/api/members/${id}`, { firstName, lastName, phone, email });
      
      setEditingMember(null);
      fetchData();
      Swal.fire('Başarılı', 'Üye bilgileri güncellendi.', 'success');
    } catch (error) { 
      console.error(error);
      Swal.fire('Hata', 'Güncelleme başarısız.', 'error'); 
    }
  };

  // Sağlık Raporu Yenileme Fonksiyonu
  const handleRenewReport = async (memberId) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Sağlık Raporunu Yenile',
      text: 'Bu üyenin sağlık raporu geçerlilik süresini 1 yıl uzatmak istiyor musunuz?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Evet, Yenile'
    });

    if (isConfirmed) {
      try {
        await api.put(`/members/${memberId}/renew-report`);
        fetchData(); // Listeyi güncelle
        setViewingMember(null); // Modalı kapat
        Swal.fire('Başarılı', 'Rapor süresi 1 yıl uzatıldı.', 'success');
      } catch (error) { Swal.fire('Hata', 'İşlem başarısız.', 'error'); }
    }
  };

  const isReportExpired = (expiryDate) => expiryDate ? new Date(expiryDate) < new Date() : false;

  const prepareChartData = (attendances) => {
    if (!attendances || attendances.length === 0) return [];
    return attendances.filter(log => log.checkOut).slice(-7).map(log => {
      const durationMs = new Date(log.checkOut) - new Date(log.checkIn);
      const minutes = Math.round(durationMs / 1000 / 60);
      return { tarih: new Date(log.checkIn).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }), Süre: minutes };
    });
  };

  const filteredMembers = members.filter(m => m.role === 'MEMBER' && (m.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || m.lastName.toLowerCase().includes(searchTerm.toLowerCase())));

  return (
    <div className="page-container">
      {/* Premium Üst Alan (Başlık ve Arama) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 className="page-title" style={{ margin: 0, fontSize: '1.8rem' }}>Üye Yönetimi</h2>
          <p style={{ color: '#64748b', margin: '5px 0 0 0', fontSize: '0.9rem' }}>Sistemdeki tüm üyeleri inceleyin ve yönetin.</p>
        </div>
        
        <div style={{ position: 'relative', width: '300px' }}>
          <Search size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          <input 
            type="text" 
            placeholder="Üye adı veya soyadı ara..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 15px 10px 38px', borderRadius: '20px', border: '1px solid #cbd5e1', outline: 'none', transition: 'all 0.3s', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
            onFocus={e => e.target.style.borderColor = '#4f46e5'}
            onBlur={e => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>
      </div>

      {/* Modern Üye Tablosu */}
      <div className="table-wrapper" style={{ border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)' }}>
        <table className="modern-table">
          <thead>
            <tr>
              <th style={{ background: '#f8fafc', color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Kullanıcı</th>
              <th style={{ background: '#f8fafc', color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>İletişim</th>
              <th style={{ background: '#f8fafc', color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Sağlık Durumu</th>
              <th style={{ background: '#f8fafc', color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Cüzdan</th>
              <th style={{ background: '#f8fafc', color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', textAlign: 'right' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map(member => {
              const expired = isReportExpired(member.healthReportExpiry);
              return (
                <tr key={member.id} style={{ transition: 'background 0.2s' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)', color: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 }}>
                        {member.firstName[0]}{member.lastName[0]}
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <p style={{ margin: 0, fontWeight: '600', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.firstName} {member.lastName}</p>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#475569', fontSize: '0.9rem' }}>{member.phone || '-'}</td>
                  <td>
                    <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '5px', background: expired ? '#fee2e2' : '#dcfce3', color: expired ? '#991b1b' : '#166534' }}>
                      <Activity size={12} /> {expired ? 'Rapor Geçersiz' : 'Rapor Onaylı'}
                    </span>
                  </td>
                  <td><span style={{ fontWeight: '700', color: '#10b981', background: '#f0fdf4', padding: '4px 8px', borderRadius: '6px' }}>{member.walletBalance || 0} ₺</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button onClick={() => setViewingMember(member)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', color: '#4f46e5', transition: 'all 0.2s' }} title="Profili Görüntüle" onMouseOver={e => e.currentTarget.style.background = '#e0e7ff'} onMouseOut={e => e.currentTarget.style.background = '#f1f5f9'}><Eye size={18} /></button>
                      <button onClick={() => setEditingMember(member)} style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', color: '#0ea5e9', transition: 'all 0.2s' }} title="Düzenle" onMouseOver={e => e.currentTarget.style.background = '#e0f2fe'} onMouseOut={e => e.currentTarget.style.background = '#f1f5f9'}><Edit size={18} /></button>
                      <button onClick={() => handleDelete(member.id)} style={{ background: '#fef2f2', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer', color: '#ef4444', transition: 'all 0.2s' }} title="Sil" onMouseOver={e => e.currentTarget.style.background = '#fecaca'} onMouseOut={e => e.currentTarget.style.background = '#fef2f2'}><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredMembers.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Arama kriterlerine uygun üye bulunamadı.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Gelişmiş Kullanıcı Kartı (Kayan Yapı - Scrollable) */}
      {viewingMember && (
        <div className="glass-overlay" onClick={() => setViewingMember(null)}>
          <div className="modal-content custom-scroll" onClick={e => e.stopPropagation()} style={{ width: '800px', maxWidth: '95%', maxHeight: '90vh', overflowY: 'auto', padding: 0, borderRadius: '16px', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
            
            {/* MAVİ ALAN: İsim ve Bilgiler Artık Burada */}
            <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #1e1b4b 100%)', padding: '40px 30px', color: 'white', display: 'flex', alignItems: 'center', gap: '25px', position: 'relative', flexShrink: 0 }}>
              {/* Kapatma Butonu */}
              <button onClick={() => setViewingMember(null)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer', backdropFilter: 'blur(4px)', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background='rgba(255,255,255,0.3)'} onMouseOut={e => e.currentTarget.style.background='rgba(255,255,255,0.2)'}>
                <X size={20} />
              </button>

              {/* Avatar */}
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.2)', padding: '5px', flexShrink: 0, backdropFilter: 'blur(10px)' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'white', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '32px' }}>
                  {viewingMember.firstName[0]}{viewingMember.lastName[0]}
                </div>
              </div>

              {/* İsim ve İletişim Bilgileri (Kayan Metin Önlemi Alınmış) */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <h3 style={{ fontSize: '2.2rem', margin: '0 0 10px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {viewingMember.firstName} {viewingMember.lastName}
                </h3>
                <div style={{ display: 'flex', gap: '15px', color: '#e0e7ff', fontSize: '0.95rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={16}/> {viewingMember.email}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={16}/> {viewingMember.phone || 'Belirtilmemiş'}</span>
                </div>
              </div>
            </div>

            {/* ALT İÇERİK: Kaydırılabilir (Scrollable) Bölge */}
            <div style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '25px' }}>
              
              {/* İstatistik Kartları */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#dcfce3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#166534' }}><Wallet size={20}/></div>
                  <div><p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600' }}>CÜZDAN</p><p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a' }}>{viewingMember.walletBalance || 0} ₺</p></div>
                </div>
                
                {/* Sağlık Raporu Kartı (Güncellendi) */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: isReportExpired(viewingMember.healthReportExpiry) ? '#fee2e2' : '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isReportExpired(viewingMember.healthReportExpiry) ? '#991b1b' : '#0369a1' }}><Activity size={20}/></div>
                    <button onClick={() => handleRenewReport(viewingMember.id)} style={{ border: 'none', background: '#4f46e5', color: 'white', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.75rem' }}>Yenile</button>
                  </div>
                  <div>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600' }}>SAĞLIK RAPORU</p>
                    <p style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold', color: isReportExpired(viewingMember.healthReportExpiry) ? '#ef4444' : '#0f172a' }}>
                      {viewingMember.healthReportExpiry ? new Date(viewingMember.healthReportExpiry).toLocaleDateString('tr-TR') : 'YOK'}
                    </p>
                  </div>
                </div>

                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#991b1b' }}><Calendar size={20}/></div>
                  <div><p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600' }}>TOPLAM ZİYARET</p><p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a' }}>{viewingMember.attendances?.length || 0} Kez</p></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                {/* Modern Trend Grafiği */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', minHeight: '280px' }}>
                  <h4 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}><BarChart2 size={18} color="#4f46e5" /> Performans Trendi (Dk)</h4>
                  {prepareChartData(viewingMember.attendances).length > 0 ? (
                    <div style={{ width: '100%', height: '220px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={prepareChartData(viewingMember.attendances)} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorSure" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="tarih" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                          <Area type="monotone" dataKey="Süre" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSure)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '8px', color: '#94a3b8', fontSize: '0.9rem' }}>Henüz antrenman verisi oluşmamış.</div>
                  )}
                </div>

                {/* Paketler Listesi */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: '280px' }}>
                  <h4 style={{ margin: '0 0 15px 0', color: '#0f172a' }}>Aktif/Geçmiş Paketler</h4>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {viewingMember.subscriptions && viewingMember.subscriptions.length > 0 ? (
                      viewingMember.subscriptions.map(sub => (
                        <div key={sub.id} style={{ padding: '15px', border: '1px solid #f1f5f9', borderRadius: '8px', background: '#f8fafc' }}>
                          <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#334155', fontSize: '0.95rem' }}>{sub.package?.name}</p>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b' }}>
                            <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '3px 8px', borderRadius: '4px', fontWeight: '600' }}>{sub.package?.branch}</span>
                            <span>Bitiş: {new Date(sub.endDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>Üyenin hiç paketi yok.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      )}

      {/* Standart Düzenleme Modalı */}
      {editingMember && (
        <div className="glass-overlay" onClick={() => setEditingMember(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ borderRadius: '16px', border: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#0f172a' }}>Üye Bilgilerini Güncelle</h3>
              <button onClick={() => setEditingMember(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleEditSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div className="input-group" style={{ flex: 1 }}><label>Ad</label><input required className="modern-input" value={editingMember.firstName} onChange={e => setEditingMember({...editingMember, firstName: e.target.value})} /></div>
                <div className="input-group" style={{ flex: 1 }}><label>Soyad</label><input required className="modern-input" value={editingMember.lastName} onChange={e => setEditingMember({...editingMember, lastName: e.target.value})} /></div>
              </div>
              <div className="input-group"><label>Telefon Numarası</label><input className="modern-input" value={editingMember.phone || ''} onChange={e => setEditingMember({...editingMember, phone: e.target.value})} /></div>
              <button type="submit" className="btn-primary" style={{ padding: '12px', fontSize: '1rem', marginTop: '10px', borderRadius: '8px' }}>Değişiklikleri Kaydet</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}