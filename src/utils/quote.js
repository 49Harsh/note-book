/**
 * Quote API utility functions
 * Handles fetching inspirational quotes with caching and error handling
 */

const QUOTE_API_URL = 'https://api.quotable.io/random';
const QUOTE_CACHE_KEY = 'notebook-app-cached-quote';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

/**
 * Check if cached quote is still valid
 * @param {Object} cachedData - Cached quote data with timestamp
 * @returns {boolean} Whether the cache is still valid
 */
const isCacheValid = (cachedData) => {
  if (!cachedData || !cachedData.timestamp) {
    return false;
  }
  
  const now = Date.now();
  const cacheAge = now - cachedData.timestamp;
  
  return cacheAge < CACHE_DURATION;
};

/**
 * Get cached quote from localStorage
 * @returns {Object|null} Cached quote data or null if not found/invalid
 */
const getCachedQuote = () => {
  try {
    const cachedData = localStorage.getItem(QUOTE_CACHE_KEY);
    if (!cachedData) {
      return null;
    }
    
    const parsedData = JSON.parse(cachedData);
    
    if (isCacheValid(parsedData)) {
      return parsedData.quote;
    } else {
      // Remove expired cache
      localStorage.removeItem(QUOTE_CACHE_KEY);
      return null;
    }
  } catch (error) {
    console.error('Error reading cached quote:', error);
    localStorage.removeItem(QUOTE_CACHE_KEY);
    return null;
  }
};

/**
 * Cache quote data to localStorage
 * @param {Object} quote - Quote data to cache
 */
const cacheQuote = (quote) => {
  try {
    const cacheData = {
      quote,
      timestamp: Date.now()
    };
    
    localStorage.setItem(QUOTE_CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error caching quote:', error);
  }
};

/**
 * Fetch a random quote from the API
 * @returns {Promise<Object>} Quote object with text and author
 */
const fetchQuoteFromAPI = async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
  
  try {
    const response = await fetch(QUOTE_API_URL, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Format the quote data
    const quote = {
      text: data.content || 'Be yourself; everyone else is already taken.',
      author: data.author || 'Oscar Wilde',
      id: data._id || Date.now().toString(),
      tags: data.tags || [],
      length: data.length || data.content?.length || 0
    };
    
    return quote;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Request timed out');
    } else if (error.message.includes('fetch')) {
      throw new Error('Network error - please check your connection');
    } else {
      throw error;
    }
  }
};

/**
 * Get a random inspirational quote
 * First checks cache, then falls back to API, then to fallback quotes
 * @param {boolean} forceRefresh - Force fetch from API even if cache is valid
 * @returns {Promise<Object>} Quote object with text, author, and metadata
 */
export const getRandomQuote = async (forceRefresh = false) => {
  try {
    // Check cache first (unless forcing refresh)
    if (!forceRefresh) {
      const cachedQuote = getCachedQuote();
      if (cachedQuote) {
        return {
          ...cachedQuote,
          fromCache: true
        };
      }
    }
    
    // Try to fetch from API
    const quote = await fetchQuoteFromAPI();
    
    // Cache the new quote
    cacheQuote(quote);
    
    return {
      ...quote,
      fromCache: false
    };
    
  } catch (error) {
    console.warn('Failed to fetch quote from API:', error.message);
    
    // Fall back to cached quote even if expired
    const cachedQuote = getCachedQuote();
    if (cachedQuote) {
      return {
        ...cachedQuote,
        fromCache: true,
        fallback: true
      };
    }
    
    // Final fallback to hardcoded quotes
    return getFallbackQuote();
  }
};

/**
 * Get a fallback quote when API and cache are unavailable
 * @returns {Object} Fallback quote object
 */
export const getFallbackQuote = () => {
  const fallbackQuotes = [
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs"
    },
    {
      text: "Life is what happens to you while you're busy making other plans.",
      author: "John Lennon"
    },
    {
      text: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt"
    },
    {
      text: "Be yourself; everyone else is already taken.",
      author: "Oscar Wilde"
    },
    {
      text: "In the end, we will remember not the words of our enemies, but the silence of our friends.",
      author: "Martin Luther King Jr."
    },
    {
      text: "The only impossible journey is the one you never begin.",
      author: "Tony Robbins"
    },
    {
      text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      author: "Winston Churchill"
    },
    {
      text: "The best time to plant a tree was 20 years ago. The second best time is now.",
      author: "Chinese Proverb"
    }
  ];
  
  const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
  const selectedQuote = fallbackQuotes[randomIndex];
  
  return {
    ...selectedQuote,
    id: `fallback-${randomIndex}`,
    tags: ['inspirational'],
    length: selectedQuote.text.length,
    fromCache: false,
    fallback: true
  };
};

/**
 * Clear the quote cache
 */
export const clearQuoteCache = () => {
  try {
    localStorage.removeItem(QUOTE_CACHE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing quote cache:', error);
    return false;
  }
};

/**
 * Get cache status information
 * @returns {Object} Cache status and metadata
 */
export const getQuoteCacheInfo = () => {
  try {
    const cachedData = localStorage.getItem(QUOTE_CACHE_KEY);
    if (!cachedData) {
      return { hasCache: false };
    }
    
    const parsedData = JSON.parse(cachedData);
    const now = Date.now();
    const cacheAge = now - parsedData.timestamp;
    const isValid = isCacheValid(parsedData);
    
    return {
      hasCache: true,
      isValid,
      cacheAge,
      cachedAt: new Date(parsedData.timestamp).toISOString(),
      expiresAt: new Date(parsedData.timestamp + CACHE_DURATION).toISOString(),
      quote: parsedData.quote
    };
  } catch (error) {
    console.error('Error getting cache info:', error);
    return { hasCache: false, error: error.message };
  }
};

const quoteUtils = {
  getRandomQuote,
  getFallbackQuote,
  clearQuoteCache,
  getQuoteCacheInfo
};

export default quoteUtils;
