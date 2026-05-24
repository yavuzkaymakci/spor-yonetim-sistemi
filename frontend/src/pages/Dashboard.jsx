import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import api from '../services/api';

export default function Dashboard() {
  const [budget, setBudget] = useState({ totalIncome: 0, totalExpense: 0, netProfit: 0 });

  useEffect(() => {
    api.get('/budget').then(res => setBudget(res.data)).catch(console.error);
  }, []);

  const chartData = [
    { name: 'Toplam Gelir', Tutar: budget.totalIncome, fill: '#10b981' },
    { name: 'Toplam Gider', Tutar: budget.totalExpense, fill: '#ef4444' }
  ];

  return (
    <div className="page-container">
      <h2 className="page-title">Sistem Özeti & Finans</h2>
      
      <div className="dashboard-grid" style={{ marginBottom: '30px' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '15px', background: '#dcfce3', borderRadius: '50%', color: '#166534' }}><TrendingUp size={32} /></div>
          <div>
            <h3 className="card-title" style={{ color: '#166534' }}>Toplam Gelir</h3>
            <div className="card-value">{budget.totalIncome} ₺</div>
          </div>
        </div>
        
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '15px', background: '#fee2e2', borderRadius: '50%', color: '#991b1b' }}><TrendingDown size={32} /></div>
          <div>
            <h3 className="card-title" style={{ color: '#991b1b' }}>Toplam Gider</h3>
            <div className="card-value">{budget.totalExpense} ₺</div>
          </div>
        </div>
        
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px', backgroundColor: '#f8fafc' }}>
          <div style={{ padding: '15px', background: '#e0e7ff', borderRadius: '50%', color: '#4338ca' }}><DollarSign size={32} /></div>
          <div>
            <h3 className="card-title" style={{ color: '#4338ca' }}>Net Kar</h3>
            <div className="card-value">{budget.netProfit} ₺</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title" style={{ marginBottom: '20px' }}>Gelir / Gider Analizi</h3>
        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val} ₺`} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} />
              <Bar dataKey="Tutar" radius={[6, 6, 0, 0]} barSize={80} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}