# 📔 Notebook App

A modern, responsive note-taking application built with React.js featuring local storage, inspirational quotes, and a beautiful dark/light theme system.

![Notebook App](https://img.shields.io/badge/React-19.1.1-blue) ![CSS3](https://img.shields.io/badge/CSS3-Responsive-orange) ![PWA](https://img.shields.io/badge/PWA-Ready-green) ![LocalStorage](https://img.shields.io/badge/Storage-LocalStorage-purple)

## ✨ Features

### 🎨 **Beautiful & Responsive Design**
- Modern, clean interface with smooth animations
- Dark/Light theme toggle with system preference detection
- Fully responsive design for desktop, tablet, and mobile
- Custom CSS variables for easy theming

### 📝 **Note Management**
- Create, edit, and delete notes with rich text support
- Real-time search functionality with highlighted results
- Auto-save functionality with LocalStorage persistence
- Note statistics (word count, total notes)
- Timestamp tracking for creation and last modified

### 🌟 **Inspirational Quotes**
- Daily inspirational quotes from Quotable API
- Smart caching system (24-hour TTL)
- Fallback quotes when offline
- Beautiful gradient quote banner

### 🚀 **Performance & UX**
- Progressive Web App (PWA) capabilities
- Offline functionality with service worker
- Error boundaries for graceful error handling
- Loading states and skeleton screens
- Debounced search for optimal performance

### 📱 **Mobile-First Approach**
- Touch-friendly interface
- Optimized for mobile devices
- Responsive navigation
- Swipe-friendly interactions

## 🛠️ Tech Stack

- **Frontend**: React.js 19.1.1 with Hooks
- **Styling**: CSS3 with CSS Variables, Flexbox & Grid
- **State Management**: React useReducer with custom hooks
- **Storage**: Browser LocalStorage
- **API**: Quotable API for inspirational quotes
- **PWA**: Service Worker for offline capability
- **Build Tool**: Create React App

## 📦 Installation & Setup

### Prerequisites
- Node.js 14.0.0 or higher
- npm 6.0.0 or higher

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/notebook-app.git
   cd notebook-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   
   The app will open at [http://localhost:3000](http://localhost:3000)

4. **Build for production**
   ```bash
   npm run build
   ```

## 🏗️ Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Header.jsx       # App header with search and theme toggle
│   ├── Header.css
│   ├── NoteCard.jsx     # Individual note card component
│   ├── NoteCard.css
│   ├── ErrorBoundary.jsx # Error handling component
│   └── ErrorBoundary.css
├── hooks/               # Custom React hooks
│   ├── useNotes.js     # Notes state management
│   └── useTheme.js     # Theme management
├── utils/               # Utility functions
│   ├── storage.js      # LocalStorage operations
│   └── quote.js        # Quote API integration
├── styles/              # Global styles and variables
│   └── variables.css   # CSS custom properties
├── App.js              # Main application component
├── App.css             # Main application styles
├── index.js            # Application entry point
└── index.css           # Global base styles
```

## 🎯 Key Features Explained

### Theme System
The app features a sophisticated theme system with:
- Light and dark mode support
- System preference detection
- Smooth transitions between themes
- CSS custom properties for consistent theming

### Note Management
Notes are managed through a custom hook (`useNotes`) that provides:
- CRUD operations (Create, Read, Update, Delete)
- Search and filtering capabilities
- Auto-save functionality
- Persistent storage with LocalStorage

### Quote Integration
The inspirational quote feature includes:
- Daily random quotes from Quotable API
- Smart caching to reduce API calls
- Graceful fallbacks for offline use
- Error handling and retry mechanisms

## 🔧 Configuration

### Environment Variables
The app uses environment variables for configuration:

- `NODE_ENV`: Determines development vs production mode
- `REACT_APP_VERSION`: App version (optional)

### PWA Configuration
Service Worker registration can be enabled/disabled in `src/index.js`:

```javascript
// Enable PWA
serviceWorkerRegistration.register();

// Disable PWA
serviceWorkerRegistration.unregister();
```

## 📱 Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🚀 Deployment

### Netlify Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Connect your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `build`
   - Deploy automatically on push

### Other Platforms
The built app can be deployed to any static hosting service:
- Vercel
- GitHub Pages
- Surge.sh
- AWS S3 + CloudFront

## 🧪 Testing

Run the test suite:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## 🔍 Performance

The app is optimized for performance with:
- Code splitting and lazy loading
- Efficient re-rendering with React.memo
- Debounced search functionality
- Optimized CSS with minimal reflows
- Compressed assets and images

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Quotable API](https://github.com/lukePeavey/quotable) for inspirational quotes
- [Create React App](https://create-react-app.dev/) for the project setup
- Icons and emojis from Unicode Standard

## 📊 Features Roadmap

- [ ] Export notes (PDF, Markdown, TXT)
- [ ] Note categories and tags
- [ ] Advanced search filters
- [ ] Note sharing functionality
- [ ] Cloud sync integration
- [ ] Rich text editor with formatting
- [ ] Note attachments and images
- [ ] Collaborative editing
- [ ] Data encryption

## 🐛 Bug Reports & Feature Requests

Please use the [GitHub Issues](https://github.com/your-username/notebook-app/issues) page to report bugs or request new features.

## 📈 Analytics & Performance

The app includes web vitals reporting for performance monitoring. Check the browser console for performance metrics in development mode.

---

**Made with ❤️ and React.js**

*A modern note-taking experience for the digital age*
