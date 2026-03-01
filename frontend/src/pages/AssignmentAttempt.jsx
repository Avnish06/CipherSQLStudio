import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { Play, Lightbulb, Save, ChevronLeft, Table as TableIcon, AlertCircle, CheckCircle, Database, HelpCircle, Layout } from 'lucide-react';
import './AssignmentAttempt.scss';

const AssignmentAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme } = React.useContext(ThemeContext);
  const { user, loading: authLoading } = React.useContext(AuthContext);
  const [assignment, setAssignment] = useState(null);
  const [query, setQuery] = useState('SELECT * FROM employees;');
  const [results, setResults] = useState(null);
  const [hint, setHint] = useState('');
  const [explanation, setExplanation] = useState('');
  const [grading, setGrading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);
  const [gradeLoading, setGradeLoading] = useState(false);
  const [error, setError] = useState(null);
  const [assistantAnalysis, setAssistantAnalysis] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (authLoading) return;
      if (!user) {
        setLoading(false);
        return;
      }

      // Ensure Authorization header exists (race condition fix)
      if (!axios.defaults.headers.common['Authorization']) {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser?.token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedUser.token}`;
        }
      }

      try {
        const [assignmentRes, progressRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/assignments/${id}`),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/progress/${id}`).catch(err => {
              console.warn('Progress fetch failed:', err.response?.data || err.message);
              return { data: {} };
          })
        ]);

        setAssignment(assignmentRes.data);
        
        if (progressRes.data && progressRes.data.sqlQuery) {
          setQuery(progressRes.data.sqlQuery);
          if (progressRes.data.isCompleted) {
            setResults({ isCorrect: true, message: 'Challenge Completed!', rows: [], fields: [] });
          }
        } else if (assignmentRes.data.sampleTables.length > 0) {
          setQuery(`SELECT * FROM ${assignmentRes.data.sampleTables[0].tableName} LIMIT 5;`);
        }
      } catch (err) {
        setError('Sandbox connection error. Check your login status.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, authLoading, user]);

  const handleExecute = async () => {
    setExecuting(true);
    setResults(null);
    setError(null);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/sql/execute`, {
        assignmentId: id,
        sql: query
      });
      setResults(response.data);
      setAssistantAnalysis(null);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
      setAssistantAnalysis(err.response?.data?.aiAnalysis || null);
    } finally {
      setExecuting(false);
    }
  };

  const handleExplain = async () => {
    setExplainLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/sql/explain`, {
        assignmentId: id,
        sql: query
      });
      setExplanation(response.data.explanation);
    } catch (err) {
      setExplanation('Query analysis is taking too long. Please try again.');
    } finally {
      setExplainLoading(false);
    }
  };

  const handleGrade = async () => {
    if (!results) return;
    setGradeLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/assignments/grade`, {
        assignmentId: id,
        sql: query,
        result: results.rows
      });
      setGrading(response.data.grading);
    } catch (err) {
      setGrading('Grading unavailable right now.');
    } finally {
      setGradeLoading(false);
    }
  };

  const handleGetHint = async () => {
    setHintLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/hints`, {
        assignmentId: id,
        currentQuery: query,
        lastError: error
      });
      setHint(response.data.hint);
    } catch (err) {
      setHint('Try reviewing the table schema on the left.');
    } finally {
      setHintLoading(false);
    }
  };

  if (authLoading || (loading && !error)) return <div className="loader">Loading Challenge Data...</div>;
  
  if (!user) {
    return (
      <div className="error-state">
        <AlertCircle size={48} />
        <h2>Authentication Required</h2>
        <p>Please sign in to access this SQL Challenge and your study assistant.</p>
        <button onClick={() => navigate('/login')} className="auth-btn">Sign In</button>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="error-state">
        <AlertCircle size={48} />
        <h2>Challenge Not Found</h2>
        <p>The challenge you are looking for does not exist or has been removed.</p>
        <button onClick={() => navigate('/')} className="toolbar-btn">Back to Challenges</button>
      </div>
    );
  }

  if (error && !assignment) {
    return (
      <div className="error-state">
        <AlertCircle size={48} />
        <h2>Connection Error</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="toolbar-btn">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="workspace">
      <div className="workspace__toolbar">
        <button onClick={() => navigate('/')} className="toolbar-btn">
          <ChevronLeft size={18} />
          <span>Challenges</span>
        </button>
        <div className="workspace__status">
           <span className="workspace__title">{assignment.title}</span>
           <span className={`status-pill difficulty--${assignment.description.toLowerCase()}`}>
            {assignment.description}
           </span>
        </div>
      </div>

      <div className="workspace__main">
        <aside className="workspace__sidebar">
          <section className="section section--question">
            <h2 className="section__title">The Challenge</h2>
            <p className="section__content">{assignment.question}</p>
          </section>

          <section className="section section--schema">
            <h2 className="section__title">Schema Reference</h2>
            {assignment.sampleTables.map(table => (
              <div key={table.tableName} className="schema-table">
                <div className="schema-table__name">
                  <Database size={14} />
                  <span>{table.tableName}</span>
                </div>
                <ul className="schema-table__cols">
                  {table.columns.map(col => (
                    <li key={col.columnName}>
                      <span className="col-name">{col.columnName}</span>
                      <span className="col-type">{col.dataType}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </aside>

        <div className="workspace__content">
          <div className="editor-panel">
            <div className="panel-header">
              <div className="panel-header__title">
                <Layout size={14} />
                <span>IDE SandBox</span>
              </div>
              <div className="panel-header__actions">
                <button 
                  onClick={handleGetHint} 
                  disabled={hintLoading}
                  className="btn-hint"
                  title="Get Help"
                >
                  <Lightbulb size={16} />
                  <span>{hintLoading ? 'Loading...' : 'Hint'}</span>
                </button>
                <button 
                  onClick={handleExplain} 
                  disabled={explainLoading || !query}
                  className="btn-explain"
                  title="Explain Query"
                >
                  <HelpCircle size={16} />
                  <span>{explainLoading ? '...' : 'Explain'}</span>
                </button>
                <button 
                  onClick={handleExecute} 
                  disabled={executing}
                  className="btn-run"
                >
                  <Play size={16} />
                  <span>{executing ? '...' : 'Run Query'}</span>
                </button>
                {results && (
                  <button 
                    onClick={handleGrade} 
                    disabled={gradeLoading}
                    className="btn-grade"
                  >
                    <CheckCircle size={16} />
                    <span>{gradeLoading ? '...' : 'Submit'}</span>
                  </button>
                )}
              </div>
            </div>
            <div className="editor-view">
              <Editor
                height="100%"
                defaultLanguage="sql"
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                value={query}
                onChange={setQuery}
                options={{
                  minimap: { enabled: false },
                  fontSize: 16,
                  padding: { top: 10 },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  lineNumbers: 'on',
                  roundedSelection: true,
                }}
              />
            </div>
          </div>

          <div className="results-panel">
            <div className="panel-header">
              <div className="panel-header__title">Execution Results</div>
            </div>
            <div className="results-content">
              {hint && (
                <div className="hint-banner">
                  <Lightbulb size={18} className="hint-banner__icon" />
                  <p>{hint}</p>
                </div>
              )}

              {error && (
                <div className="error-banner">
                  <div className="error-main">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                  {assistantAnalysis && (
                    <div className="system-analysis">
                      <p><strong>System Analysis:</strong> {assistantAnalysis}</p>
                    </div>
                  )}
                </div>
              )}

              {explanation && (
                <div className="explanation-banner">
                  <h3>Query Breakdown</h3>
                  <div className="explanation-content">{explanation}</div>
                  <button onClick={() => setExplanation('')} className="close-btn">Dismiss</button>
                </div>
              )}

              {grading && (
                <div className="grading-banner">
                  <h3>Performance Report</h3>
                  <div className="grading-content">{grading}</div>
                  <button onClick={() => setGrading(null)} className="close-btn">Dismiss</button>
                </div>
              )}

              {results && (
                <div className="results-wrapper">
                  {results.isCorrect ? (
                    <div className="status-banner success">
                      <CheckCircle size={20} />
                      <span>{results.message}</span>
                    </div>
                  ) : results.rows.length === 0 ? (
                    <div className="status-banner info">
                      <span>Query successful but returned no rows.</span>
                    </div>
                  ) : null}

                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          {results.fields.map(field => (
                            <th key={field}>{field}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.rows.map((row, i) => (
                          <tr key={i}>
                            {results.fields.map(field => (
                              <td key={field}>{row[field]}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              {!results && !error && (
                <div className="empty-state">
                  <TableIcon size={48} />
                  <p>Run your query to see results here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentAttempt;
