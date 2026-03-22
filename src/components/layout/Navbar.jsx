import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSearch } from '../../context/SearchContext';
import { Search, User, ChevronDown, SlidersHorizontal, Bell, BookOpen, Crown, Sparkles, Power } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import './MainLayout.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { searchQuery, setSearchQuery } = useSearch();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  return (
    <nav className="navbar">
      <div className="navbar-container container flex justify-between items-center">
        
        <div className="navbar-left flex items-center gap-4">
          <Link to="/" className="navbar-logo">
            <span style={{fontWeight: 700, fontSize: '1.5rem', color: 'var(--text-main)', letterSpacing: '-0.5px'}}>
              portfolio<span style={{color: '#a3e635'}}>alert</span>
            </span>
          </Link>
          {user && (
            <div className="navbar-links flex gap-4">
              <NavLink end to="/" className="nav-link">PORTFOLIOS</NavLink>
              <NavLink to="/alerts" className="nav-link">ALERTS</NavLink>
            </div>
          )}
        </div>

        {user && (
          <div className="navbar-right flex items-center gap-4">
            <div className="search-bar">
              <Search size={16} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search portfolio..." 
                className="search-input" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="user-menu-container" ref={dropdownRef} style={{ position: 'relative' }}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)} 
                className="user-dropdown-btn flex items-center gap-2"
                title="Profile Options"
              >
                <User size={16} style={{ color: 'var(--primary)' }} />
                <span className="user-email-text" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  {user?.displayName ? user.displayName.toUpperCase() : user?.email?.split('@')[0].toUpperCase()}
                </span>
                <ChevronDown size={16} style={{ color: 'var(--text-main)' }} />
              </button>

              {dropdownOpen && (
                <div className="user-dropdown-menu">
                  <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <SlidersHorizontal size={18} /> Profile
                  </Link>
                  <Link to="/alerts" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <Bell size={18} /> Alerts
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button onClick={logout} className="dropdown-item logout-item"><Power size={18} /> Logout</button>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </nav>
  );
}
