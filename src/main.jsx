import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { InventoryProvider } from './context/InventoryContext.jsx';
import './styles/global.css'; import './styles/auth.css'; import './styles/dashboard.css';
createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider><InventoryProvider><App /></InventoryProvider></AuthProvider></BrowserRouter>);
