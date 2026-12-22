import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ViewerProvider } from './context/ViewerContext';
import { ErrorBoundary } from './components';
import './styles/base.css';
import './styles/motion.css';
import './styles/markdown.css';
import './styles/markdownBlocks.css';
import './styles/code.css';
import './styles/callouts.css';
import './styles/print.css';
import 'katex/dist/katex.min.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary fallbackTitle="LuminaMD Application Error">
      <ViewerProvider>
        <App />
      </ViewerProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
