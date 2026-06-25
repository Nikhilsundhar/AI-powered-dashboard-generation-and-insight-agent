import { useState, useEffect } from "react";
import axios from "axios";
import ChartRenderer from "./components/ChartRenderer";

const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8000"
  : "";

function App() {
  const [question, setQuestion] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [schema, setSchema] = useState([]);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSqlExpanded, setIsSqlExpanded] = useState(false);
  const [error, setError] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [expandedTables, setExpandedTables] = useState({});

  // Sample queries to help user start
  const sampleQueries = [
    { text: "Show total sales by region", label: "Regional Sales" },
    { text: "What is the daily sales trend?", label: "Sales Trend" },
    { text: "Compare sales across products and regions", label: "Product Performance" },
  ];

  // Fetch Database Schema on mount
  useEffect(() => {
    const fetchSchema = async () => {
      setSchemaLoading(true);
      try {
        const response = await axios.get(`${API_BASE}/schema`);
        if (response.data && !response.data.error) {
          setSchema(response.data);
          // Expand first table by default
          if (response.data.length > 0) {
            setExpandedTables({ [response.data[0].table_name]: true });
          }
        }
      } catch (err) {
        console.error("Failed to load schema:", err);
      } finally {
        setSchemaLoading(false);
      }
    };
    fetchSchema();
  }, []);

  const generateDashboard = async (queryText = question) => {
    if (!queryText.trim()) return;
    setIsLoading(true);
    setError(null);
    setCopySuccess(false);
    setIsSqlExpanded(false);

    try {
      const response = await axios.post(`${API_BASE}/generate-dashboard`, {
        question: queryText
      });
      
      if (response.data && response.data.error) {
        setError(response.data.error);
      } else {
        setDashboard(response.data);
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while connecting to the analytics server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleClick = (text) => {
    setQuestion(text);
    generateDashboard(text);
  };

  const copySql = () => {
    if (dashboard?.sql) {
      navigator.clipboard.writeText(dashboard.sql);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const toggleTable = (tableName) => {
    setExpandedTables(prev => ({
      ...prev,
      [tableName]: !prev[tableName]
    }));
  };

  return (
    <div className="app-container">
      {/* 1. Sidebar Panel */}
      <aside className="sidebar">
        <div className="brand-container">
          <div className="brand-logo">J</div>
          <div className="brand-info">
            <h2 className="brand-name">JInsight</h2>
            <span className="brand-subtitle">AI BI Platform</span>
          </div>
        </div>

        {/* Quick Start Panel */}
        <div className="sidebar-section">
          <h3 className="section-title">Quick Prompts</h3>
          <div className="sample-list">
            {sampleQueries.map((q, idx) => (
              <button
                key={idx}
                className="sample-btn"
                onClick={() => handleSampleClick(q.text)}
                disabled={isLoading}
              >
                <span className="sample-btn-icon">✦</span>
                <span className="sample-btn-text">{q.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Database Schema Browser */}
        <div className="sidebar-section">
          <h3 className="section-title">Dataset Schema</h3>
          {schemaLoading ? (
            <div className="schema-loader">
              <span className="spinner"></span>
              Loading database schema...
            </div>
          ) : schema.length > 0 ? (
            <div className="schema-browser">
              {schema.map((table) => (
                <div key={table.table_name} className="schema-table-item">
                  <button 
                    className={`schema-table-header ${expandedTables[table.table_name] ? 'expanded' : ''}`}
                    onClick={() => toggleTable(table.table_name)}
                  >
                    <span className="table-icon">📁</span>
                    <span className="table-name">{table.table_name}</span>
                    <span className="arrow-indicator">{expandedTables[table.table_name] ? '▼' : '▶'}</span>
                  </button>
                  {expandedTables[table.table_name] && (
                    <ul className="schema-column-list">
                      {table.columns.map((col) => (
                        <li key={col.name} className="schema-column-item">
                          <span className="col-name">{col.name}</span>
                          <span className="col-type">{col.type.toLowerCase()}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="schema-empty">No schemas discovered.</div>
          )}
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <main className="main-content">
        {/* Top bar with user query input */}
        <header className="query-header">
          <div className="search-bar-wrapper">
            <span className="search-icon">🔍</span>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generateDashboard()}
              placeholder="Ask JInsight to query tables, aggregate data, or build a chart..."
              className="query-input"
              disabled={isLoading}
            />
            <button 
              onClick={() => generateDashboard()} 
              className="generate-btn"
              disabled={isLoading}
            >
              {isLoading ? "Running..." : "Analyze"}
            </button>
          </div>
        </header>

        {/* Content body */}
        <div className="dashboard-body">
          {error && (
            <div className="error-card">
              <div className="error-icon">⚠️</div>
              <div className="error-content">
                <h4 className="error-title">Query Execution Failed</h4>
                <p className="error-message">{error}</p>
              </div>
            </div>
          )}

          {/* LOADING SKELETON */}
          {isLoading && (
            <div className="dashboard-skeleton">
              <div className="skeleton-title pulsing"></div>
              
              {/* Pulsing KPIs */}
              <div className="skeleton-kpi-row">
                <div className="skeleton-kpi pulsing"></div>
                <div className="skeleton-kpi pulsing"></div>
                <div className="skeleton-kpi pulsing"></div>
              </div>

              {/* Pulsing Charts */}
              <div className="skeleton-chart-grid">
                <div className="skeleton-chart pulsing"></div>
                <div className="skeleton-chart pulsing"></div>
              </div>

              {/* Pulsing Insights */}
              <div className="skeleton-insights pulsing"></div>
            </div>
          )}

          {/* DASHBOARD VIEWER */}
          {!isLoading && dashboard && (
            <div className="dashboard-view animate-fade-in">
              <div className="dashboard-view-header">
                <h1 className="dashboard-main-title">{dashboard.title}</h1>
              </div>

              {/* KPI metrics row */}
              {dashboard.kpis && dashboard.kpis.length > 0 && (
                <div className="kpi-grid">
                  {dashboard.kpis.map((kpi, index) => {
                    const isPositive = kpi.change && kpi.change.startsWith("+");
                    const isNegative = kpi.change && kpi.change.startsWith("-");
                    return (
                      <div key={index} className="kpi-card">
                        <div className="kpi-label">{kpi.label}</div>
                        <div className="kpi-value">{kpi.value}</div>
                        {kpi.change && (
                          <div className={`kpi-change ${isPositive ? 'positive' : isNegative ? 'negative' : 'neutral'}`}>
                            {kpi.change}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Charts grid */}
              {dashboard.visualizations && dashboard.visualizations.length > 0 ? (
                <div className={`charts-grid charts-count-${dashboard.visualizations.length}`}>
                  {dashboard.visualizations.map((chart, index) => (
                    <ChartRenderer
                      key={index}
                      chart={chart}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-charts-alert">
                  No visualizations were generated for this request.
                </div>
              )}

              {/* Business Insights Panel */}
              {dashboard.insights && dashboard.insights.length > 0 && (
                <div className="insights-panel">
                  <h3 className="panel-title">Business Insights</h3>
                  <div className="insights-list">
                    {dashboard.insights.map((insight, index) => (
                      <div key={index} className="insight-item">
                        <span className="insight-bullet">✦</span>
                        <p className="insight-text">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collapsible SQL Query Inspector */}
              {dashboard.sql && (
                <div className="sql-panel">
                  <button 
                    className={`sql-header-btn ${isSqlExpanded ? 'active' : ''}`}
                    onClick={() => setIsSqlExpanded(!isSqlExpanded)}
                  >
                    <span className="sql-header-title">
                      {isSqlExpanded ? "▼ Hide Generated SQL" : "▶ Show Generated SQL"}
                    </span>
                    <span className="sql-sub">BigQuery Standard SQL</span>
                  </button>

                  {isSqlExpanded && (
                    <div className="sql-code-container">
                      <div className="sql-code-header">
                        <span>SQL Query</span>
                        <button className="copy-btn" onClick={copySql}>
                          {copySuccess ? "✔ Copied!" : "📋 Copy SQL"}
                        </button>
                      </div>
                      <pre className="sql-code">
                        <code>{dashboard.sql}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* WELCOME LANDING */}
          {!isLoading && !dashboard && !error && (
            <div className="welcome-container">
              <div className="welcome-hero-glowing"></div>
              <div className="welcome-icon">⚡</div>
              <h2 className="welcome-title">Welcome to JInsight</h2>
              <p className="welcome-text">
                Ask any question about your BigQuery datasets. JInsight will analyze your schemas, 
                generate optimized SQL queries, extract metrics, and assemble a live analytics dashboard dynamically.
              </p>
              <div className="welcome-tips">
                <span className="tip-title">Try asking:</span>
                <ul className="tip-list">
                  <li>"Show monthly sales trend"</li>
                  <li>"What are the top selling regions and their product counts?"</li>
                  <li>"Compare revenue performance of each region as a pie chart"</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;