// finsight-frontend/src/App.tsx
import { useState, useEffect } from 'react';
import './App.css';

interface Metrics {
  revenue?: string | null;
  netIncome?: string | null;
  operatingMargin?: string | null;
  debtToEquity?: string | null;
  currentRatio?: string | null;
  peRatio?: string | null;
  returnOnEquity?: string | null;
  error?: string;
}

interface Analysis {
  id: string;
  fileName: string;
  timestamp: string;
  metrics: Metrics;
  summary: string;
  recommendation: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<Analysis | null>(null);
  const [history, setHistory] = useState<Analysis[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load analysis history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/api/analyses`);
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] || null);
    setError(null);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const analysis = await response.json();
      setCurrentAnalysis(analysis);
      setFile(null);
      
      // Refresh history
      fetchHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>FinSight</h1>
        <p>AI-Powered Financial Report Analyser</p>
      </header>

      <main className="container">
        <section className="upload-section">
          <form onSubmit={handleUpload} className="upload-form">
            <label htmlFor="file-input" className="file-label">
              <input
                id="file-input"
                type="file"
                accept=".pdf,.csv,.txt"
                onChange={handleFileChange}
                disabled={loading}
              />
              <span>{file ? file.name : 'Select a financial report (PDF, CSV, or TXT)'}</span>
            </label>
            <button type="submit" disabled={!file || loading} className="submit-btn">
              {loading ? 'Analysing...' : 'Analyse Report'}
            </button>
          </form>

          {error && <div className="error-message">{error}</div>}
        </section>

        {currentAnalysis && (
          <section className="results-section">
            <div className="results-header">
              <h2>Analysis Results</h2>
              <p className="file-name">{currentAnalysis.fileName}</p>
            </div>

            <div className="results-grid">
              <div className="metrics-card">
                <h3>Key Metrics</h3>
                <dl className="metrics-list">
                  {Object.entries(currentAnalysis.metrics).map(([key, value]) => (
                    <div key={key} className="metric-item">
                      <dt>{key}</dt>
                      <dd>{value !== null ? String(value) : '—'}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="summary-card">
                <h3>Executive Summary</h3>
                <p>{currentAnalysis.summary}</p>
              </div>

              <div className="recommendation-card">
                <h3>Investment Signal</h3>
                <p>{currentAnalysis.recommendation}</p>
              </div>
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section className="history-section">
            <h2>Recent Analyses</h2>
            <div className="history-list">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="history-item"
                  onClick={() => setCurrentAnalysis(item)}
                >
                  <div className="history-header">
                    <h4>{item.fileName}</h4>
                    <span className="history-date">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="history-summary">{item.summary.slice(0, 100)}...</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
