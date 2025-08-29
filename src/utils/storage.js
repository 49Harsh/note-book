/**
 * LocalStorage utility functions for managing notes
 * Handles CRUD operations for notes data persistence
 */

const NOTES_KEY = 'notebook-app-notes';

/**
 * Generate a unique ID for notes
 * @returns {string} Unique identifier
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Get all notes from localStorage
 * @returns {Array} Array of note objects
 */
export const getNotes = () => {
  try {
    const notesJson = localStorage.getItem(NOTES_KEY);
    if (!notesJson) {
      return [];
    }
    const notes = JSON.parse(notesJson);
    // Sort notes by last modified date (newest first)
    return notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  } catch (error) {
    console.error('Error retrieving notes from localStorage:', error);
    return [];
  }
};

/**
 * Save all notes to localStorage
 * @param {Array} notes - Array of note objects
 * @returns {boolean} Success status
 */
export const saveNotes = (notes) => {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return true;
  } catch (error) {
    console.error('Error saving notes to localStorage:', error);
    return false;
  }
};

/**
 * Add a new note
 * @param {Object} noteData - Note object with title and content
 * @returns {Object|null} The created note or null if failed
 */
export const addNote = (noteData) => {
  try {
    const existingNotes = getNotes();
    const newNote = {
      id: generateId(),
      title: noteData.title || 'Untitled Note',
      content: noteData.content || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: noteData.tags || []
    };
    
    const updatedNotes = [newNote, ...existingNotes];
    const success = saveNotes(updatedNotes);
    
    return success ? newNote : null;
  } catch (error) {
    console.error('Error adding new note:', error);
    return null;
  }
};

/**
 * Update an existing note
 * @param {string} noteId - ID of the note to update
 * @param {Object} updateData - Data to update
 * @returns {Object|null} The updated note or null if failed
 */
export const updateNote = (noteId, updateData) => {
  try {
    const existingNotes = getNotes();
    const noteIndex = existingNotes.findIndex(note => note.id === noteId);
    
    if (noteIndex === -1) {
      console.error('Note not found:', noteId);
      return null;
    }
    
    const updatedNote = {
      ...existingNotes[noteIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    existingNotes[noteIndex] = updatedNote;
    const success = saveNotes(existingNotes);
    
    return success ? updatedNote : null;
  } catch (error) {
    console.error('Error updating note:', error);
    return null;
  }
};

/**
 * Delete a note by ID
 * @param {string} noteId - ID of the note to delete
 * @returns {boolean} Success status
 */
export const deleteNote = (noteId) => {
  try {
    const existingNotes = getNotes();
    const filteredNotes = existingNotes.filter(note => note.id !== noteId);
    
    if (filteredNotes.length === existingNotes.length) {
      console.error('Note not found for deletion:', noteId);
      return false;
    }
    
    return saveNotes(filteredNotes);
  } catch (error) {
    console.error('Error deleting note:', error);
    return false;
  }
};

/**
 * Search notes by title or content
 * @param {string} searchTerm - Search query
 * @param {Array} notes - Notes array to search in (optional, gets from storage if not provided)
 * @returns {Array} Filtered notes
 */
export const searchNotes = (searchTerm, notes = null) => {
  const notesToSearch = notes || getNotes();
  
  if (!searchTerm || searchTerm.trim() === '') {
    return notesToSearch;
  }
  
  const term = searchTerm.toLowerCase().trim();
  
  return notesToSearch.filter(note => 
    note.title.toLowerCase().includes(term) || 
    note.content.toLowerCase().includes(term) ||
    (note.tags && note.tags.some(tag => tag.toLowerCase().includes(term)))
  );
};

/**
 * Get note statistics
 * @returns {Object} Statistics object
 */
export const getNotesStats = () => {
  const notes = getNotes();
  
  return {
    totalNotes: notes.length,
    totalWords: notes.reduce((total, note) => {
      return total + (note.content ? note.content.trim().split(/\s+/).length : 0);
    }, 0),
    lastModified: notes.length > 0 ? notes[0].updatedAt : null
  };
};
