import React, { useEffect, useState } from 'react';
import { getDB } from '../../services/mockDb';
import { TrendingUp, TrendingDown } from 'lucide-react';
import './MainLayout.css';

export default function TickerFooter() {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    // Simulated price updates every 3 seconds for the ticker
    const db = getDB();
    const initialStocks = (db.stocks || []).slice(0, 15).map(s => ({
      ...s,
      price: (Math.random() * 2000 + 100).toFixed(2),
      change: (Math.random() * 5 - 2.5).toFixed(2)
    }));
    setStocks(initialStocks);

    const interval = setInterval(() => {
      setStocks(prev => prev.map(s => {
        const volatility = (Math.random() * 2 - 1);
        const newPrice = Math.max(0, parseFloat(s.price) + volatility);
        const currentChange = parseFloat(s.change);
        const newChange = currentChange * 0.95 + volatility * 0.05; // smoothing
        
        return {
          ...s,
          price: newPrice.toFixed(2),
          change: newChange.toFixed(2)
        };
      }));
    }, 3000); // 3 sec tick
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="ticker-footer">
      <div className="marquee-wrapper">
        <div className="marquee">
          {stocks.concat(stocks).map((stock, idx) => {
            const isPos = parseFloat(stock.change) >= 0;
            return (
              <span key={idx} className="ticker-item">
                <span className="ticker-symbol">{stock.ticker}</span>
                <span className="ticker-price">{stock.price}</span>
                <span className={`ticker-change ${isPos ? 'text-success' : 'text-danger'} flex items-center`}>
                  {isPos ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
                  {Math.abs(stock.change)}%
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
