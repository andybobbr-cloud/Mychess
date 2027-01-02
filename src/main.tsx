import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

window.onerror = (msg, url, line) => {
  const root = document.getElementById('root');
  if (root) {
    root.innerHTML = `<div style="padding:20px;color:#fca5a5;font-family:monospace;font-size:13px;"><b>Ошибка запуска:</b><br/>${msg}<br/>Строка: ${line}</div>`;
  }
};

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
