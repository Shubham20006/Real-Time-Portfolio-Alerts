import React from 'react';
import Navbar from './Navbar';
import TickerFooter from './TickerFooter';
import './MainLayout.css';

export default function MainLayout({ children }) {
  return (
    <div className="main-layout flex flex-col min-h-screen">
      <Navbar />
      <main className="main-content flex-grow">
        {children}
      </main>
      <TickerFooter />
    </div>
  );
}
