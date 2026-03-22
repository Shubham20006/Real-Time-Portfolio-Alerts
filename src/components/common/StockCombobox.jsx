import React, { useState, useEffect, useRef } from 'react';
import { getDB } from '../../services/mockDb';
import './StockCombobox.css';

export default function StockCombobox({ value, onChange }) {
  const [stocks, setStocks] = useState([]);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    // Load stocks master list from DB
    const db = getDB();
    setStocks(db.stocks || []);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const filteredStocks = query === '' 
    ? stocks 
    : stocks.filter((s) => 
        s.name.toLowerCase().includes(query.toLowerCase()) || 
        s.ticker.toLowerCase().includes(query.toLowerCase())
      );

  return (
    <div className="combobox-wrapper" ref={wrapperRef}>
      <input
        type="text"
        className="form-control"
        placeholder="Search by company name or ticker..."
        value={query || (value ? value.ticker : '')}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
          onChange(null); // Clear selection if typing again
        }}
        onClick={() => setIsOpen(true)}
      />
      
      {isOpen && filteredStocks.length > 0 && (
        <ul className="combobox-options">
          {filteredStocks.map((stock) => (
            <li 
              key={stock.ticker}
              className="combobox-option"
              onClick={() => {
                onChange(stock);
                setQuery(stock.name);
                setIsOpen(false);
              }}
            >
              <span className="cb-ticker">{stock.ticker}</span>
              <span className="cb-name">{stock.name}</span>
            </li>
          ))}
        </ul>
      )}
      {isOpen && query && filteredStocks.length === 0 && (
        <div className="combobox-options p-2 text-muted" style={{padding: '0.5rem', color: 'gray'}}>
          No stocks found.
        </div>
      )}
    </div>
  );
}
