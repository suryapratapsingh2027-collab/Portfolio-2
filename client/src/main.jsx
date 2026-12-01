import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import '@fontsource/poppins/latin-300.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import './styles/index.css';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
          <MotionConfig reducedMotion="user">
            <App />
            <Toaster position="bottom-center" toastOptions={{ className: '!rounded-lg !text-sm dark:!bg-grey-800 dark:!text-white' }} />
          </MotionConfig>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
