import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getUserPortfolio, getUserAlerts, saveUserAlert, getAlertLogs } from '../../services/mockDb';
import StockCombobox from '../../components/common/StockCombobox';

export default function AlertsManager() {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  
  const [selectedStock, setSelectedStock] = useState(null);
  const [upperBound, setUpperBound] = useState('');
  const [lowerBound, setLowerBound] = useState('');
  
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const port = await getUserPortfolio(user.id);
    const alts = await getUserAlerts(user.id);
    const lgs = await getAlertLogs(user.id);
    setPortfolio(port);
    setAlerts(alts);
    setLogs(lgs);
  };

  useEffect(() => {
    if (user) loadData();
    // Poll logs occasionally (mocking websocket/sse push)
    const intv = setInterval(() => {
      if(user) getAlertLogs(user.id).then(setLogs);
    }, 5000);
    return () => clearInterval(intv);
  }, [user]);

  const handleSaveAlert = async (e) => {
    e.preventDefault();
    if (!selectedStock) return alert("Select a stock");
    if (!upperBound && !lowerBound) return alert("Provide at least one threshold");
    
    await saveUserAlert(user.id, selectedStock.ticker, upperBound || 99999, lowerBound || -99999);
    setMessage(`Alert for ${selectedStock.ticker} saved successfully!`);
    setTimeout(() => setMessage(''), 3000);
    loadData();
    setSelectedStock(null);
    setUpperBound('');
    setLowerBound('');
  };

  return (
    <div className="container" style={{ maxWidth: '900px', margin: '2rem auto' }}>
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem', fontWeight: 500, textAlign: 'center' }}>Global Alert Settings</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>Set +/- % movement thresholds. The system will dispatch an email alert when the live price crosses these bounds relative to your average buy price.</p>
        
        {message && <div style={{ background: '#ecfdf5', color: '#047857', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' }}>{message}</div>}
        
        <form onSubmit={handleSaveAlert} className="flex gap-4 items-end flex-wrap mt-4">
          <div className="form-group" style={{ flex: '2', minWidth: '220px' }}>
            <label className="form-label mb-2 block text-muted">Stock from your Portfolio</label>
            <select 
              className="form-control" 
              value={selectedStock ? selectedStock.ticker : ''}
              onChange={(e) => {
                const s = portfolio.find(p => p.ticker === e.target.value);
                setSelectedStock(s);
              }}
            >
              <option value="">Select holding...</option>
              {portfolio.map(p => (
                <option key={p.ticker} value={p.ticker}>{p.name} ({p.ticker})</option>
              ))}
              <option value="PORTFOLIO">OVERALL PORTFOLIO (Aggregated)</option>
            </select>
          </div>
          
          <div className="form-group" style={{ flex: '1', minWidth: '140px' }}>
            <label className="form-label mb-2 block text-muted">Upper Limit (+%)</label>
            <input 
              type="number" step="0.1" className="form-control" placeholder="e.g. 5.0"
              value={upperBound} onChange={e => setUpperBound(e.target.value)}
            />
          </div>
          
          <div className="form-group" style={{ flex: '1', minWidth: '140px' }}>
            <label className="form-label mb-2 block text-muted">Lower Limit (-%)</label>
            <input 
              type="number" step="0.1" className="form-control" placeholder="e.g. -5.0"
              value={lowerBound} onChange={e => setLowerBound(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label mb-2 block" style={{ visibility: 'hidden' }}>Submit</label>
            <button type="submit" className="btn-primary px-6 h-fit" style={{ height: '38px' }}>SAVE</button>
          </div>
        </form>
      </div>

      <div className="flex gap-4" style={{ flexDirection: 'column' }}>
        <div className="card" style={{ padding: '2rem' }}>
           <h3 style={{ marginBottom: '1rem', fontWeight: 500 }}>Active Thresholds</h3>
           {alerts.length === 0 ? <p className="text-muted">No active alerts configured.</p> : (
             <table className="portfolio-table w-full">
               <thead><tr><th>Target</th><th>Upper Boundary</th><th>Lower Boundary</th><th>Status</th></tr></thead>
               <tbody>
                 {alerts.map(a => (
                   <tr key={a.id}>
                     <td style={{ fontWeight: 500 }}>{a.ticker}</td>
                     <td className="text-success">+{a.upperTrigger}%</td>
                     <td className="text-danger">-{Math.abs(a.lowerTrigger)}%</td>
                     <td>
                        <span style={{ 
                          background: a.status === 'active' ? '#ecfdf5' : '#fef2f2',
                          color: a.status === 'active' ? '#047857' : '#ef4444',
                          padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600
                         }}>
                           {a.status.toUpperCase()}
                        </span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           )}
        </div>

        <div className="card" style={{ padding: '2rem' }}>
           <h3 style={{ marginBottom: '1rem', fontWeight: 500 }}>Dispatched Alerts History</h3>
           {logs.length === 0 ? <p className="text-muted" style={{ color: 'var(--text-muted)' }}>No alerts triggered yet. Price monitoring is active.</p> : (
             <ul style={{ listStyle: 'none', padding: 0 }}>
               {logs.map(log => (
                 <li key={log.id} style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                   <div style={{ background: '#eff6ff', color: '#1d4ed8', padding: '0.5rem', borderRadius: '8px' }}>
                     📬
                   </div>
                   <div>
                     <p style={{ margin: 0, fontWeight: 500, color: 'var(--text-main)' }}>{log.message}</p>
                     <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(log.timestamp).toLocaleString()}</p>
                   </div>
                 </li>
               ))}
             </ul>
           )}
        </div>
      </div>
    </div>
  );
}
