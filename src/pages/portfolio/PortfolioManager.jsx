import React, { useEffect, useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import { useSearch } from '../../context/SearchContext';
import toast from 'react-hot-toast';
import { 
  getUserPortfolio, 
  addOrUpdatePortfolioStock, 
  removePortfolioStock, 
  batchUploadPortfolio 
} from '../../services/mockDb';
import StockCombobox from '../../components/common/StockCombobox';
import './PortfolioManager.css';

export default function PortfolioManager() {
  const { user } = useAuth();
  const { livePrices } = useRealtime();
  const { searchQuery } = useSearch();
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New Stock State
  const [selectedStock, setSelectedStock] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) loadPortfolio();
  }, [user]);

  const loadPortfolio = async () => {
    setLoading(true);
    const data = await getUserPortfolio(user.id);
    setHoldings(data);
    setLoading(false);
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    if (!selectedStock || !quantity || !buyPrice) return alert("Please fill all fields");
    
    await addOrUpdatePortfolioStock(user.id, selectedStock.ticker, quantity, buyPrice);
    setSelectedStock(null);
    setQuantity('');
    setBuyPrice('');
    setIsEditing(false);
    loadPortfolio();
  };

  const handleDelete = async (ticker) => {
    if (window.confirm(`Are you sure you want to remove ${ticker} from your portfolio?`)) {
      await removePortfolioStock(user.id, ticker);
      loadPortfolio();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      if (data.length > 0) {
        if (window.confirm(`Found ${data.length} records. Upload to portfolio? Existing records will be updated.`)) {
          try {
            await batchUploadPortfolio(user.id, data);
            loadPortfolio();
            toast.success("Import successful!");
          } catch (error) {
            toast.error(error.message, { duration: 6000 });
          }
        }
      } else {
        toast.error("No valid data found in file.");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="portfolio-manager">
      <div className="card add-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontWeight: '500' }}>Add companies to Core Watchlist</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Keep track of latest announcements, insider trades and credit ratings of your portfolio.</p>
        
        <form className="add-form-row" onSubmit={handleAddStock}>
          <div style={{ flex: '1 1 250px', textAlign: 'left' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, fontSize: '0.85rem', color: 'var(--text-main)' }}>Company Name</label>
            <StockCombobox value={selectedStock} onChange={setSelectedStock} />
          </div>
          
          <div style={{ flex: '1 1 120px', textAlign: 'left' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, fontSize: '0.85rem', color: 'var(--text-main)' }}>Quantity</label>
            <input 
              type="number" min="1" className="form-control" placeholder="e.g. 50"
              value={quantity} onChange={e => setQuantity(e.target.value)}
            />
          </div>
          
          <div style={{ flex: '1 1 120px', textAlign: 'left' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 500, fontSize: '0.85rem', color: 'var(--text-main)' }}>Buy Price (₹)</label>
            <input 
              type="number" min="0" step="0.01" className="form-control" placeholder="e.g. 1500"
              value={buyPrice} onChange={e => setBuyPrice(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2" style={{ flex: '0 0 auto' }}>
            <button type="submit" className="btn-primary" style={{ padding: '0.6rem 1.5rem', height: '100%' }}>
              {isEditing ? 'UPDATE' : 'ADD'}
            </button>
            <button 
              type="button" 
              className="btn-outline" 
              style={{ padding: '0.6rem 1rem', height: '100%' }}
              onClick={() => fileInputRef.current?.click()}
            >
              IMPORT (.XLSX)
            </button>
            <input 
              type="file" 
              id="excel-upload" 
              accept=".xlsx, .xls, .csv" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </div>
        </form>
      </div>

      <div className="table-panel">
        {loading ? (
          <div className="p-4 text-center">Loading portfolio...</div>
        ) : holdings.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>
            Your portfolio is empty. Add a stock or import to start tracking.
          </div>
        ) : (
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Ticker</th>
                <th>Quantity</th>
                <th>Avg Buy Price</th>
                <th>LTP (Live)</th>
                <th>Current Value</th>
                <th>Gain/Loss</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {holdings.filter(h => h.name.toLowerCase().includes(searchQuery.toLowerCase()) || h.ticker.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
                 <tr><td colSpan="8" className="p-4 text-center text-muted">No holdings match your search '{searchQuery}'.</td></tr>
              ) : holdings
                  .filter(h => h.name.toLowerCase().includes(searchQuery.toLowerCase()) || h.ticker.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((h) => {
                const currentPrice = livePrices[h.ticker] || h.buyPrice;
                const currentValue = h.quantity * currentPrice;
                const cost = h.quantity * h.buyPrice;
                const gainLoss = currentValue - cost;
                const gainLossPct = (gainLoss / cost) * 100;
                const isPos = gainLoss >= 0;

                return (
                  <tr key={h.ticker}>
                    <td style={{ fontWeight: 500 }}>{h.name}</td>
                    <td>{h.ticker}</td>
                    <td>{h.quantity}</td>
                    <td>₹{h.buyPrice.toFixed(2)}</td>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>₹{currentPrice.toFixed(2)}</td>
                    <td style={{ fontWeight: 600 }}>₹{currentValue.toLocaleString('en-IN', {maximumFractionDigits: 2})}</td>
                    <td className={isPos ? 'text-success' : 'text-danger'}>
                      {isPos ? '+' : ''}₹{gainLoss.toFixed(2)} ({gainLossPct.toFixed(2)}%)
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="action-btn edit" onClick={() => {
                          setSelectedStock({ticker: h.ticker, name: h.name});
                          setQuantity(h.quantity);
                          setBuyPrice(h.buyPrice);
                          setIsEditing(true);
                        }}>Edit</button>
                        <button className="action-btn delete" onClick={() => handleDelete(h.ticker)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
