import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ViewerProvider } from './context/ViewerContext';
import { ErrorBoundary } from './components';
import './styles/palette.css';
import './styles/base.css';
import './styles/motion.css';
import './styles/markdown.css';
import './styles/markdownBlocks.css';
import './styles/code.css';
import './styles/callouts.css';
import './styles/print.css';
import 'katex/dist/katex.min.css';
import { applyTheme, loadTheme } from './utils/theme';

// Before anything is drawn, so a dark app does not start with a light flash
applyTheme(loadTheme());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary fallbackTitle="Lumina ran into a problem">
      <ViewerProvider>
        <App />
      </ViewerProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
