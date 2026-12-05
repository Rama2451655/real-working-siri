import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// A crash inside any screen must never leave a black page: show a recovery button instead.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    try { localStorage.setItem('m_lasterror', String(error && error.stack ? error.stack : error).slice(0, 1500)); } catch { /* ignore */ }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', justifyContent: 'center', padding: 24, background: '#05050f', color: '#fff', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ fontSize: 18, fontWeight: 600 }}>Something went wrong</div>
        <div style={{ fontSize: 12, opacity: 0.7, maxWidth: 320 }}>{String(this.state.error && this.state.error.message ? this.state.error.message : this.state.error).slice(0, 200)}</div>
        <button onClick={() => this.setState({ error: null })} style={{ padding: '10px 18px', borderRadius: 12, background: '#6366f1', color: '#fff', border: 0 }}>Try again</button>
        <button onClick={() => { try { localStorage.removeItem('m_3d'); } catch { /* ignore */ } window.location.reload(); }} style={{ padding: '8px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.12)', color: '#fff', border: 0, fontSize: 12 }}>Reload app</button>
      </div>
    );
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
