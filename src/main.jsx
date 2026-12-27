import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { motionAllowed } from './utils/motion.js';
import './index.css';

// Animations are only switched on when the visitor has not asked for reduced motion.
// Without this class every section is shown in its final, static state.
if (motionAllowed()) document.documentElement.classList.add('motion');

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
