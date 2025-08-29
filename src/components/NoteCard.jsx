/**
 * NoteCard Component
 * Displays a note preview with title, content snippet, and actions
 */

import React, { useState } from 'react';
import './NoteCard.css';

/**
 * Format date to human readable format
 */
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffTime / (1000 * 60));

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
};

/**
 * Truncate text to specified length
 */
const truncateText = (text, maxLength = 150) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

/**
 * Get word count from text
 */
const getWordCount = (text) => {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
};

/**
 * Note Card Component
 */
const NoteCard = ({
  note,
  onEdit = () => {},
  onDelete = () => {},
  onClick = () => {},
  className = '',
  searchTerm = '',
  isSelected = false
}) => {
  const [showActions, setShowActions] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Handle delete with confirmation
  const handleDelete = (e) => {
    e.stopPropagation();
    setIsDeleting(true);
    
    // Simple confirmation - in a real app you might use a modal
    if (window.confirm(`Are you sure you want to delete "${note.title}"?`)) {
      onDelete(note.id);
    } else {
      setIsDeleting(false);
    }
  };

  // Handle edit
  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(note);
  };

  // Handle card click
  const handleCardClick = () => {
    if (!isDeleting && !showActions) {
      onClick(note);
    }
  };

  // Highlight search terms in text
  const highlightText = (text, searchTerm) => {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? 
        <mark key={index} className="search-highlight">{part}</mark> : 
        part
    );
  };

  const wordCount = getWordCount(note.content);
  const hasContent = note.content && note.content.trim().length > 0;
  
  return (
    <article 
      className={`note-card ${className} ${isSelected ? 'note-card--selected' : ''} ${isDeleting ? 'note-card--deleting' : ''}`}
      onClick={handleCardClick}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      tabIndex={0}
      role="button"
      aria-label={`Note: ${note.title}`}
    >
      {/* Note Header */}
      <header className="note-card__header">
        <h3 className="note-card__title">
          {searchTerm ? highlightText(note.title, searchTerm) : note.title}
        </h3>
        
        <div className={`note-card__actions ${showActions ? 'note-card__actions--visible' : ''}`}>
          <button
            className="note-card__action note-card__action--edit"
            onClick={handleEdit}
            aria-label="Edit note"
            title="Edit note"
          >
            <span className="action-icon">✏️</span>
          </button>
          
          <button
            className="note-card__action note-card__action--delete"
            onClick={handleDelete}
            aria-label="Delete note"
            title="Delete note"
            disabled={isDeleting}
          >
            <span className="action-icon">
              {isDeleting ? '⏳' : '🗑️'}
            </span>
          </button>
        </div>
      </header>

      {/* Note Content Preview */}
      {hasContent && (
        <div className="note-card__content">
          <p className="note-card__preview">
            {searchTerm ? 
              highlightText(truncateText(note.content), searchTerm) : 
              truncateText(note.content)
            }
          </p>
        </div>
      )}

      {/* Note Footer */}
      <footer className="note-card__footer">
        <div className="note-card__meta">
          <span className="note-card__date" title={new Date(note.updatedAt).toLocaleString()}>
            {formatDate(note.updatedAt)}
          </span>
          
          {wordCount > 0 && (
            <span className="note-card__word-count" title={`${wordCount} words`}>
              <span className="meta-icon">📝</span>
              {wordCount}
            </span>
          )}
          
          {note.tags && note.tags.length > 0 && (
            <span className="note-card__tag-count" title={`${note.tags.length} tags`}>
              <span className="meta-icon">🏷️</span>
              {note.tags.length}
            </span>
          )}
        </div>

        {/* Tags Preview */}
        {note.tags && note.tags.length > 0 && (
          <div className="note-card__tags">
            {note.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="note-tag">
                {tag}
              </span>
            ))}
            {note.tags.length > 3 && (
              <span className="note-tag note-tag--more">
                +{note.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </footer>

      {/* Empty State */}
      {!hasContent && (
        <div className="note-card__empty">
          <span className="empty-icon">📝</span>
          <p className="empty-text">Click to add content</p>
        </div>
      )}
    </article>
  );
};

export default NoteCard;
