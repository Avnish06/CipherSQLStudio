import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ChevronRight, Database, Layers, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './AssignmentList.scss';

const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const handleGenerateDynamic = async () => {
    setGenerating(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/assignments/generate-dynamic`, {
        difficulty: 'Intermediate',
        topic: 'General SQL'
      });
      const { question, hint } = response.data;
      if (!question) {
        throw new Error('System failed to generate a valid challenge');
      }
      alert(`Challenge Generated: ${question}\n\nHint: ${hint || 'No hint available'}`);
    } catch (error) {
      console.error('Generation Error:', error);
      alert('Failed to generate challenge. Please try again later.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/assignments`);
        setAssignments(response.data);
      } catch (error) {
        console.error('Error fetching assignments:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  if (loading) return <div className="loader">Initializing Workspace...</div>;

  return (
    <div className="assignments-page">
      <header className="assignments-page__header">
        <div className="header-main">
          <h1 className="assignments-page__title">SQL Mastery Track</h1>
          <p className="assignments-page__subtitle">Select a challenge to sharpen your database querying skills.</p>
        </div>
        <button 
          className="btn-new-challenge" 
          onClick={handleGenerateDynamic}
          disabled={generating}
        >
          <RefreshCw size={18} />
          <span>{generating ? 'Refreshing...' : 'New Challenge'}</span>
        </button>
      </header>

      <div className="assignments-grid">
        {assignments.map((assignment) => (
          <div key={assignment._id} className="assignment-card">
            <div className="assignment-card__header">
              <span className={`difficulty difficulty--${assignment.description.toLowerCase()}`}>
                {assignment.description}
              </span>
              <Layers size={18} className="assignment-card__icon" />
            </div>
            <h3 className="assignment-card__title">{assignment.title}</h3>
            <p className="assignment-card__question">{assignment.question}</p>
            <Link to={`/attempt/${assignment._id}`} className="assignment-card__btn">
              <span>Start Assignment</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssignmentList;
