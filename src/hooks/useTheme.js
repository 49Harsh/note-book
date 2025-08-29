/**
 * Custom hook for theme management
 * Handles light/dark mode toggle with localStorage persistence
 */

import { useState, useEffect, useCallback } from 'react';

const THEME_KEY = 'notebook-app-theme';
const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

/**
 * Get the user's system theme preference
 * @returns {string} 'light' or 'dark'
 */
const getSystemTheme = () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? THEMES.DARK 
      : THEMES.LIGHT;
  }
  return THEMES.LIGHT;
};

/**
 * Get saved theme from localStorage or fall back to system preference
 * @returns {string} Theme name ('light' or 'dark')
 */
const getSavedTheme = () => {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme && Object.values(THEMES).includes(savedTheme)) {
      return savedTheme;
    }
  } catch (error) {
    console.error('Error reading theme from localStorage:', error);
  }
  
  return getSystemTheme();
};

/**
 * Save theme preference to localStorage
 * @param {string} theme - Theme name to save
 */
const saveTheme = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.error('Error saving theme to localStorage:', error);
  }
};

/**
 * Apply theme to document root element
 * @param {string} theme - Theme name to apply
 */
const applyTheme = (theme) => {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
    
    // Also add class for CSS compatibility
    document.documentElement.classList.remove('light-theme', 'dark-theme');
    document.documentElement.classList.add(`${theme}-theme`);
    
    // Update meta theme-color for mobile browsers
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      const color = theme === THEMES.DARK ? '#1a1a1a' : '#ffffff';
      themeColorMeta.setAttribute('content', color);
    }
  }
};

/**
 * Custom hook for theme management
 * @returns {Object} Theme state and control functions
 */
export const useTheme = () => {
  const [theme, setTheme] = useState(() => getSavedTheme());
  const [systemTheme, setSystemTheme] = useState(() => getSystemTheme());

  // Apply theme when it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemThemeChange = (e) => {
      const newSystemTheme = e.matches ? THEMES.DARK : THEMES.LIGHT;
      setSystemTheme(newSystemTheme);
      
      // If user hasn't set a preference, update to follow system
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (!savedTheme) {
        setTheme(newSystemTheme);
      }
    };

    // Add listener
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemThemeChange);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleSystemThemeChange);
    }

    // Cleanup
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleSystemThemeChange);
      } else {
        mediaQuery.removeListener(handleSystemThemeChange);
      }
    };
  }, []);

  // Toggle between light and dark themes
  const toggleTheme = useCallback(() => {
    const newTheme = theme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT;
    setTheme(newTheme);
    saveTheme(newTheme);
  }, [theme]);

  // Set specific theme
  const setSpecificTheme = useCallback((newTheme) => {
    if (Object.values(THEMES).includes(newTheme)) {
      setTheme(newTheme);
      saveTheme(newTheme);
    } else {
      console.error(`Invalid theme: ${newTheme}. Available themes:`, Object.values(THEMES));
    }
  }, []);

  // Reset to system theme
  const resetToSystemTheme = useCallback(() => {
    const currentSystemTheme = getSystemTheme();
    setTheme(currentSystemTheme);
    localStorage.removeItem(THEME_KEY);
  }, []);

  // Check if current theme is dark
  const isDarkMode = theme === THEMES.DARK;

  // Check if theme matches system preference
  const isFollowingSystem = theme === systemTheme;

  return {
    // Current theme state
    theme,
    isDarkMode,
    isLightMode: !isDarkMode,
    systemTheme,
    isFollowingSystem,
    
    // Theme control functions
    toggleTheme,
    setTheme: setSpecificTheme,
    resetToSystemTheme,
    
    // Theme constants
    themes: THEMES
  };
};

/**
 * Theme provider context (optional, for advanced use cases)
 * This can be used to provide theme context to the entire app
 */
export const ThemeContext = (() => {
  if (typeof React !== 'undefined' && React.createContext) {
    return React.createContext({
      theme: THEMES.LIGHT,
      isDarkMode: false,
      toggleTheme: () => {},
      setTheme: () => {},
      resetToSystemTheme: () => {}
    });
  }
  return null;
})();

export default useTheme;
