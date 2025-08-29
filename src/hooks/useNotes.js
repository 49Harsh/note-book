/**
 * Custom hook for managing notes state with localStorage persistence
 * Provides CRUD operations and state management for the notebook application
 */

import { useReducer, useEffect, useCallback } from 'react';
import { getNotes, addNote, updateNote, deleteNote, searchNotes } from '../utils/storage';

// Action types for the reducer
const ACTIONS = {
  LOAD_NOTES: 'LOAD_NOTES',
  ADD_NOTE: 'ADD_NOTE',
  UPDATE_NOTE: 'UPDATE_NOTE',
  DELETE_NOTE: 'DELETE_NOTE',
  SET_SEARCH_TERM: 'SET_SEARCH_TERM',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Initial state
const initialState = {
  notes: [],
  filteredNotes: [],
  searchTerm: '',
  loading: false,
  error: null,
  stats: {
    totalNotes: 0,
    totalWords: 0,
    lastModified: null
  }
};

// Reducer function to handle state updates
const notesReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.LOAD_NOTES:
      const loadedNotes = action.payload;
      return {
        ...state,
        notes: loadedNotes,
        filteredNotes: state.searchTerm 
          ? searchNotes(state.searchTerm, loadedNotes) 
          : loadedNotes,
        loading: false,
        error: null,
        stats: {
          totalNotes: loadedNotes.length,
          totalWords: loadedNotes.reduce((total, note) => {
            return total + (note.content ? note.content.trim().split(/\s+/).length : 0);
          }, 0),
          lastModified: loadedNotes.length > 0 ? loadedNotes[0].updatedAt : null
        }
      };

    case ACTIONS.ADD_NOTE:
      const newNote = action.payload;
      const notesAfterAdd = [newNote, ...state.notes];
      return {
        ...state,
        notes: notesAfterAdd,
        filteredNotes: state.searchTerm 
          ? searchNotes(state.searchTerm, notesAfterAdd) 
          : notesAfterAdd,
        error: null,
        stats: {
          ...state.stats,
          totalNotes: notesAfterAdd.length,
          totalWords: state.stats.totalWords + (newNote.content ? newNote.content.trim().split(/\s+/).length : 0),
          lastModified: newNote.updatedAt
        }
      };

    case ACTIONS.UPDATE_NOTE:
      const { noteId, updatedData } = action.payload;
      const notesAfterUpdate = state.notes.map(note => 
        note.id === noteId 
          ? { ...note, ...updatedData, updatedAt: new Date().toISOString() }
          : note
      );
      
      return {
        ...state,
        notes: notesAfterUpdate,
        filteredNotes: state.searchTerm 
          ? searchNotes(state.searchTerm, notesAfterUpdate) 
          : notesAfterUpdate,
        error: null,
        stats: {
          totalNotes: notesAfterUpdate.length,
          totalWords: notesAfterUpdate.reduce((total, note) => {
            return total + (note.content ? note.content.trim().split(/\s+/).length : 0);
          }, 0),
          lastModified: notesAfterUpdate.length > 0 
            ? Math.max(...notesAfterUpdate.map(n => new Date(n.updatedAt).getTime()))
            : null
        }
      };

    case ACTIONS.DELETE_NOTE:
      const noteIdToDelete = action.payload;
      const notesAfterDelete = state.notes.filter(note => note.id !== noteIdToDelete);
      
      return {
        ...state,
        notes: notesAfterDelete,
        filteredNotes: state.searchTerm 
          ? searchNotes(state.searchTerm, notesAfterDelete) 
          : notesAfterDelete,
        error: null,
        stats: {
          totalNotes: notesAfterDelete.length,
          totalWords: notesAfterDelete.reduce((total, note) => {
            return total + (note.content ? note.content.trim().split(/\s+/).length : 0);
          }, 0),
          lastModified: notesAfterDelete.length > 0 
            ? Math.max(...notesAfterDelete.map(n => new Date(n.updatedAt).getTime()))
            : null
        }
      };

    case ACTIONS.SET_SEARCH_TERM:
      const searchTerm = action.payload;
      return {
        ...state,
        searchTerm,
        filteredNotes: searchTerm 
          ? searchNotes(searchTerm, state.notes) 
          : state.notes
      };

    case ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };

    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };

    case ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };

    default:
      return state;
  }
};

/**
 * Custom hook for notes management
 * @returns {Object} Notes state and action functions
 */
export const useNotes = () => {
  const [state, dispatch] = useReducer(notesReducer, initialState);

  // Load notes from localStorage on component mount
  useEffect(() => {
    const loadInitialNotes = () => {
      try {
        dispatch({ type: ACTIONS.SET_LOADING, payload: true });
        const notes = getNotes();
        dispatch({ type: ACTIONS.LOAD_NOTES, payload: notes });
      } catch (error) {
        dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to load notes' });
        console.error('Error loading notes:', error);
      }
    };

    loadInitialNotes();
  }, []);

  // Create a new note
  const createNote = useCallback(async (noteData) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true });
      const newNote = addNote(noteData);
      
      if (newNote) {
        dispatch({ type: ACTIONS.ADD_NOTE, payload: newNote });
        return newNote;
      } else {
        throw new Error('Failed to create note');
      }
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to create note' });
      console.error('Error creating note:', error);
      return null;
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  }, []);

  // Update an existing note
  const editNote = useCallback(async (noteId, updateData) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true });
      const updatedNote = updateNote(noteId, updateData);
      
      if (updatedNote) {
        dispatch({ 
          type: ACTIONS.UPDATE_NOTE, 
          payload: { noteId, updatedData: updateData }
        });
        return updatedNote;
      } else {
        throw new Error('Failed to update note');
      }
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to update note' });
      console.error('Error updating note:', error);
      return null;
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  }, []);

  // Delete a note
  const removeNote = useCallback(async (noteId) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true });
      const success = deleteNote(noteId);
      
      if (success) {
        dispatch({ type: ACTIONS.DELETE_NOTE, payload: noteId });
        return true;
      } else {
        throw new Error('Failed to delete note');
      }
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to delete note' });
      console.error('Error deleting note:', error);
      return false;
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
    }
  }, []);

  // Set search term and filter notes
  const setSearchTerm = useCallback((term) => {
    dispatch({ type: ACTIONS.SET_SEARCH_TERM, payload: term });
  }, []);

  // Clear any existing error
  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  }, []);

  // Get a specific note by ID
  const getNoteById = useCallback((noteId) => {
    return state.notes.find(note => note.id === noteId) || null;
  }, [state.notes]);

  // Refresh notes from localStorage
  const refreshNotes = useCallback(() => {
    try {
      const notes = getNotes();
      dispatch({ type: ACTIONS.LOAD_NOTES, payload: notes });
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: 'Failed to refresh notes' });
      console.error('Error refreshing notes:', error);
    }
  }, []);

  return {
    // State
    notes: state.filteredNotes, // Return filtered notes for display
    allNotes: state.notes, // Return all notes if needed
    searchTerm: state.searchTerm,
    loading: state.loading,
    error: state.error,
    stats: state.stats,
    
    // Actions
    createNote,
    editNote,
    removeNote,
    setSearchTerm,
    clearError,
    getNoteById,
    refreshNotes
  };
};

export default useNotes;
