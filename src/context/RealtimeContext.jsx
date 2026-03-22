import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getDB, getUserAlerts, logAlertTriggerEvent } from '../services/mockDb';

const RealtimeContext = createContext();

export const RealtimeProvider = ({ children }) => {
  const { user } = useAuth();
  const [livePrices, setLivePrices] = useState({});
  const [toasts, setToasts] = useState([]);

  const addToast = (message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  useEffect(() => {
    if (!user) return;
    
    const db = getDB();
    const base = {};
    (db.stocks || []).forEach(s => {
      base[s.ticker] = 1000 + (Math.random() * 1000); // Random base prices 1000-2000
    });
    setLivePrices(base);

    const intv = setInterval(async () => {
       const alerts = await getUserAlerts(user.id);
       const port = db.portfolios[user.id] || [];
       
       setLivePrices(prev => {
         const next = { ...prev };
         
         Object.keys(next).forEach(ticker => {
            const volatility = Math.random() * 20 - 10;
            next[ticker] = Math.max(1, next[ticker] + volatility);
            
            // Check alerts
            const stockAlerts = alerts.filter(a => a.ticker === ticker && a.status === 'active');
            stockAlerts.forEach(alertConf => {
               // Find buy price from portfolio
               const holding = port.find(p => p.ticker === ticker);
               if(holding) {
                 const changePct = ((next[ticker] - holding.buyPrice) / holding.buyPrice) * 100;
                 // Note: we consider threshold absolute values here
                 if (changePct >= alertConf.upperTrigger) {
                    logAlertTriggerEvent(user.id, ticker, `UPPER Threshold Breached! ${ticker} is up ${changePct.toFixed(2)}%`);
                    addToast(`🚨 ${ticker} crossed upper bound! (+${changePct.toFixed(2)}%). Alert email dispatched.`);
                 } else if (changePct <= alertConf.lowerTrigger) {
                    logAlertTriggerEvent(user.id, ticker, `LOWER Threshold Breached! ${ticker} is down ${changePct.toFixed(2)}%`);
                    addToast(`📉 ${ticker} crossed lower bound! (${changePct.toFixed(2)}%). Alert email dispatched.`);
                 }
               }
            });
         });
         return next;
       });
    }, 4000); // Updates every 4 seconds

    return () => clearInterval(intv);
  }, [user]);

  return (
    <RealtimeContext.Provider value={{ livePrices, addToast }}>
      {children}
      <div style={{ position: 'fixed', top: '24px', right: '24px', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '12px' }}>
         {toasts.map(t => (
           <div key={t.id} style={{ 
             background: 'var(--text-main)', 
             color: 'var(--white)', 
             padding: '16px 24px', 
             borderRadius: 'var(--rounded-lg)', 
             boxShadow: 'var(--shadow-md)', 
             animation: 'slideIn 0.3s ease',
             maxWidth: '350px',
             fontSize: '0.875rem',
             lineHeight: '1.4'
           }}>
             {t.message}
           </div>
         ))}
      </div>
      <style>{`
        @keyframes slideIn { 
          from { transform: translateX(120%); opacity: 0; } 
          to { transform: translateX(0); opacity: 1; } 
        }
      `}</style>
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => useContext(RealtimeContext);
