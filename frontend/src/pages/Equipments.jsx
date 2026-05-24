import { useState, useEffect } from 'react';
import { Wrench, PlusCircle, History, CheckCircle, AlertTriangle, Cpu, X } from 'lucide-react';
import Swal from 'sweetalert2';
import api from '../services/api';

export default function Equipments() {
  const [equipments, setEquipments] = useState([]);
  const [newEq, setNewEq] = useState({ name: '', serialNumber: '' });
  const [history, setHistory] = useState(null);

  const fetchData = () => {
    api.get('/equipments').then(res => setEquipments(res.data)).catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddEquipment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/equipments', newEq);
      setNewEq({ name: '', serialNumber: '' });
      fetchData();
      Swal.fire('Başarılı', 'Yeni alet sisteme kaydedildi.', 'success');
    } catch (error) { Swal.fire('Hata', 'Alet eklenemedi.', 'error'); }
  };

  const toggleStatus = async (eq) => {
    const newStatus = eq.status === 'active' ? 'maintenance' : 'active';
    try {
      await api.put(`/equipments/${eq.id}`, { status: newStatus });
      fetchData();
    } catch (error) { Swal.fire('Hata', 'İşlem başarısız.', 'error'); }
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '30px' }}>
        <h2 className="page-title">🏋️‍♂️ Ekipman Yönetim Paneli</h2>
        <p style={{ color: '#64748b' }}>Salon envanterini takip et, bakım planla ve masrafları izle.</p>
      </div>

      {/* Yeni Alet Ekleme Formu */}
      <form onSubmit={handleAddEquipment} className="card" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '180px' }}>
          <Cpu color="#4f46e5"/> <h3 style={{ margin:0, fontSize: '1rem' }}>Yeni Alet Ekle</h3>
        </div>
        <input placeholder="Alet Adı (Örn: Leg Press)" className="modern-input" style={{ flex: 1 }} value={newEq.name} onChange={e => setNewEq({...newEq, name: e.target.value})} required />
        <input placeholder="Seri No" className="modern-input" style={{ flex: 1 }} value={newEq.serialNumber} onChange={e => setNewEq({...newEq, serialNumber: e.target.value})} required />
        <button type="submit" className="btn-primary" style={{ padding: '10px 20px' }}><PlusCircle size={18} /> Kaydet</button>
      </form>

      {/* Ekipman Kartları */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {equipments.map(eq => {
          const logs = eq.maintenanceLogs || [];
          const totalCost = logs.reduce((sum, log) => sum + Number(log.cost), 0);
          
          return (
            <div key={eq.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px', borderLeft: `5px solid ${eq.status === 'active' ? '#10b981' : '#f59e0b'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{eq.name}</h3>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Seri: {eq.serialNumber}</span>
                </div>
                <button onClick={() => toggleStatus(eq)} style={{ border: 'none', background: eq.status === 'active' ? '#dcfce3' : '#fef3c7', color: eq.status === 'active' ? '#166534' : '#92400e', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {eq.status === 'active' ? <CheckCircle size={16}/> : <AlertTriangle size={16}/>}
                  {eq.status === 'active' ? 'Aktif' : 'Bakımda'}
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Toplam Bakım Gideri:</span>
                <span style={{ fontWeight: 'bold', color: '#ef4444' }}>{totalCost} ₺</span>
              </div>

              <button onClick={() => setHistory(eq)} className="btn-primary" style={{ background: '#f1f5f9', color: '#4f46e5', width: '100%' }}><History size={16} /> Bakım Geçmişi</button>
            </div>
          );
        })}
      </div>

      {/* Bakım Geçmişi ve Ekleme Modalı */}
      {history && (
      <div className="glass-overlay" onClick={() => setHistory(null)}>
          <div className="modal-content custom-scroll" onClick={(e) => e.stopPropagation()} 
              style={{ width: '600px', padding: '0', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        
          {/* Başlık */}
          <div style={{ padding: '20px 25px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{history.name} - Bakım Yönetimi</h3>
              <button onClick={() => setHistory(null)} style={{ border: 'none', background: '#f1f5f9', borderRadius: '50%', padding: '8px', cursor: 'pointer' }}><X size={18}/></button>
          </div>
        
          <div className="custom-scroll" style={{ padding: '25px', overflowY: 'auto' }}>
            
              {/* Bakım Ekleme Formu */}
              <form onSubmit={async (e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target);
                  try {
                      await api.post('/maintenance', {
                          equipmentId: history.id,
                          cost: formData.get('cost'),
                          description: formData.get('description'),
                          actionType: 'maintenance'
                      });
                      Swal.fire('Başarılı', 'Bakım kaydedildi.', 'success');
                      setHistory(null); // Modalı kapat
                      fetchData(); // Listeyi yenile
                  } catch (err) { Swal.fire('Hata', 'Kaydedilemedi.', 'error'); }
              }} style={{ marginBottom: '30px', padding: '20px', background: '#f8fafc', borderRadius: '12px' }}>
                  <h4 style={{ margin: '0 0 15px 0' }}>Yeni Bakım/Masraf Ekle</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <input name="description" placeholder="Yapılan işlem (Örn: Yağlama, Kablo Değişimi)" className="modern-input" required />
                      <div style={{ display: 'flex', gap: '10px' }}>
                          <input name="cost" type="number" placeholder="Maliyet (₺)" className="modern-input" style={{ flex: 1 }} required />
                          <button type="submit" className="btn-primary" style={{ background: '#dc2626' }}>Kaydet</button>
                      </div>
                  </div>
              </form>

              {/* Geçmiş Liste */}
              <h4 style={{ marginBottom: '15px' }}>Bakım Geçmişi</h4>
              {history.maintenanceLogs && history.maintenanceLogs.length > 0 ? (
              history.maintenanceLogs.map((log, i) => (
                  <div key={i} style={{ padding: '15px 0', borderBottom: '1px solid #f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontWeight: '600', color: '#334155' }}>{log.description}</span>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{log.actionDate ? new Date(log.actionDate).toLocaleDateString('tr-TR') : '-'}</span>
                  </div>
                  <span style={{ fontWeight: '700', color: '#dc2626', background: '#fef2f2', padding: '4px 8px', borderRadius: '6px' }}>{Number(log.cost).toLocaleString()} ₺</span>
                  </div>
              ))
              ) : (
              <p style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>Henüz masraf kaydı bulunmuyor.</p>
              )}
          </div>
          </div>
      </div>
      )}    
    </div>
  );
}