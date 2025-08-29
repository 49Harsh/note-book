import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import NoteCard from './components/NoteCard';
import ErrorBoundary from './components/ErrorBoundary';
import { useNotes } from './hooks/useNotes';
import { useTheme } from './hooks/useTheme';
import { getRandomQuote } from './utils/quote';

function App() {
  const {
    notes,
    searchTerm,
    loading,
    error,
    stats,
    createNote,
    editNote,
    removeNote,
    setSearchTerm,
    clearError
  } = useNotes();

  const { isDarkMode, toggleTheme } = useTheme();
  const [selectedNote, setSelectedNote] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  // Load quote on app start
  useEffect(() => {
    const loadQuote = async () => {
      setQuoteLoading(true);
      try {
        const randomQuote = await getRandomQuote();
        setQuote(randomQuote);
      } catch (error) {
        console.error('Failed to load quote:', error);
      } finally {
        setQuoteLoading(false);
      }
    };
    
    loadQuote();
  }, []);

  const handleAddNote = async () => {
    const newNote = await createNote({
      title: 'New Note',
      content: ''
    });
    
    if (newNote) {
      setSelectedNote(newNote);
      setShowEditor(true);
    }
  };

  const handleEditNote = (note) => {
    setSelectedNote(note);
    setShowEditor(true);
  };

  const handleDeleteNote = async (noteId) => {
    await removeNote(noteId);
    if (selectedNote && selectedNote.id === noteId) {
      setSelectedNote(null);
      setShowEditor(false);
    }
  };

  const handleNoteClick = (note) => {
    handleEditNote(note);
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
    setSelectedNote(null);
  };

  const handleSaveNote = async (noteData) => {
    if (selectedNote) {
      await editNote(selectedNote.id, noteData);
    } else {
      await createNote(noteData);
    }
    handleCloseEditor();
  };

  return (
    <div className="App">
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onAddNote={handleAddNote}
        isDarkMode={isDarkMode}
        onThemeToggle={toggleTheme}
        stats={stats}
      />

      <main className="main-content">
        {/* Quote Banner */}
        {quote && (
          <div className="quote-banner">
            <blockquote className="quote">
              <p className="quote-text">"{quote.text}"</p>
              <cite className="quote-author">— {quote.author}</cite>
            </blockquote>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-banner">
            <p className="error-message">{error}</p>
            <button onClick={clearError} className="error-close">×</button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your notes...</p>
          </div>
        )}

        {/* Notes Grid */}
        {!loading && (
          <div className="notes-container">
            {notes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <h2 className="empty-title">
                  {searchTerm ? 'No notes found' : 'Start writing your first note'}
                </h2>
                <p className="empty-description">
                  {searchTerm 
                    ? `No notes match "${searchTerm}". Try a different search term.`
                    : 'Click "New Note" to create your first note and start organizing your thoughts.'
                  }
                </p>
                {!searchTerm && (
                  <button className="empty-action" onClick={handleAddNote}>
                    ✨ Create your first note
                  </button>
                )}
              </div>
            ) : (
              <div className="notes-grid">
                {notes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onEdit={handleEditNote}
                    onDelete={handleDeleteNote}
                    onClick={handleNoteClick}
                    searchTerm={searchTerm}
                    isSelected={selectedNote?.id === note.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Simple Editor Modal - Will be replaced with proper component later */}
      {showEditor && selectedNote && (
        <div className="editor-modal">
          <div className="editor-content">
            <div className="editor-header">
              <h2>Edit Note</h2>
              <button onClick={handleCloseEditor} className="close-btn">×</button>
            </div>
            <div className="editor-form">
              <input 
                type="text" 
                placeholder="Note title..."
                defaultValue={selectedNote.title}
                className="title-input"
                id="note-title"
              />
              <textarea
                placeholder="Start writing..."
                defaultValue={selectedNote.content}
                className="content-textarea"
                id="note-content"
                rows={15}
              ></textarea>
              <div className="editor-actions">
                <button onClick={handleCloseEditor} className="btn-cancel">
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    const title = document.getElementById('note-title').value;
                    const content = document.getElementById('note-content').value;
                    handleSaveNote({ title, content });
                  }}
                  className="btn-save"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
