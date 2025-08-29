/**
 * Header Component
 * Main navigation header with app title, search, and theme toggle
 */

import React from 'react';
import './Header.css';

/**
 * Theme toggle button component
 */
const ThemeToggle = ({ isDarkMode, onToggle }) => (
  <button
    className="theme-toggle"
    onClick={onToggle}
    aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} theme`}
    title={`Switch to ${isDarkMode ? 'light' : 'dark'} theme`}
  >
    <span className="theme-icon">
      {isDarkMode ? '☀️' : '🌙'}
    </span>
  </button>
);

/**
 * Search input component
 */
const SearchInput = ({ 
  searchTerm, 
  onSearchChange, 
  placeholder = "Search notes...",
  className = "" 
}) => (
  <div className={`search-container ${className}`}>
    <span className="search-icon" aria-hidden="true">
      🔍
    </span>
    <input
      type="text"
      className="search-input"
      placeholder={placeholder}
      value={searchTerm}
      onChange={(e) => onSearchChange(e.target.value)}
      aria-label="Search notes"
    />
    {searchTerm && (
      <button
        className="search-clear"
        onClick={() => onSearchChange('')}
        aria-label="Clear search"
        title="Clear search"
      >
        ✕
      </button>
    )}
  </div>
);

/**
 * Stats display component
 */
const StatsDisplay = ({ stats }) => {
  if (!stats || stats.totalNotes === 0) return null;

  return (
    <div className="stats-display" title={`${stats.totalNotes} notes, ${stats.totalWords} words`}>
      <span className="stat-item">
        <span className="stat-icon">📝</span>
        <span className="stat-value">{stats.totalNotes}</span>
      </span>
      <span className="stat-item">
        <span className="stat-icon">📊</span>
        <span className="stat-value">{stats.totalWords}</span>
      </span>
    </div>
  );
};

/**
 * Main Header Component
 */
const Header = ({
  searchTerm = '',
  onSearchChange = () => {},
  onAddNote = () => {},
  isDarkMode = false,
  onThemeToggle = () => {},
  stats = null,
  className = ''
}) => {
  return (
    <header className={`app-header ${className}`}>
      <div className="header-content">
        {/* Left Section - Logo & Title */}
        <div className="header-left">
          <div className="app-logo">
            <span className="logo-icon" role="img" aria-label="Notebook">
              📔
            </span>
            <h1 className="app-title">
              Notebook
              <span className="app-subtitle">Your digital notepad</span>
            </h1>
          </div>
        </div>

        {/* Center Section - Search (Desktop) */}
        <div className="header-center">
          <SearchInput
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            placeholder="Search your notes..."
            className="desktop-search"
          />
        </div>

        {/* Right Section - Actions */}
        <div className="header-right">
          <StatsDisplay stats={stats} />
          
          <button
            className="add-note-btn"
            onClick={onAddNote}
            aria-label="Create new note"
            title="Create new note"
          >
            <span className="btn-icon">✨</span>
            <span className="btn-text">New Note</span>
          </button>

          <ThemeToggle 
            isDarkMode={isDarkMode}
            onToggle={onThemeToggle}
          />
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="header-mobile">
        <SearchInput
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          placeholder="Search notes..."
          className="mobile-search"
        />
      </div>
    </header>
  );
};

export default Header;
