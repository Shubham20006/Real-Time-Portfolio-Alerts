import React from 'react';
import { Link } from 'react-router-dom';
import './AuthLayout.css';

export default function AuthLayout({ 
  title, 
  subtitle, 
  altText, 
  altLink, 
  altLinkText, 
  quote, 
  quoteAuthor, 
  children 
}) {
  return (
    <div className="auth-container">
      <div className="auth-content">
        <div className="auth-left">
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          <p className="auth-alt-link">
            {altText} <Link to={altLink}>{altLinkText}</Link>
          </p>
          
          <div className="auth-quote">
            <p className="quote-text">"{quote}"</p>
            <p className="quote-author">{quoteAuthor}</p>
          </div>
        </div>
        <div className="auth-right">
          <div className="auth-card">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
