import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Send, FileText, Bot } from 'lucide-react';
import api from '../utils/api';

export default function CreateComplaint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    title: '',
    description: '',
    category: 'Water Supply',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // AI State
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAIAnalysis = async () => {
    if (!formData.title || !formData.description) {
      setError("Please fill title and description before AI analysis");
      return;
    }
    setError('');
    setAnalyzing(true);
    try {
      const response = await api.post('/ai/analyze', {
        title: formData.title,
        description: formData.description,
        category: formData.category
      });
      setAiResult(response.data);
    } catch (err) {
      setError("AI Analysis failed. Make sure API key is valid.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Adding complaint
      await api.post('/complaints', formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '0.5rem' }}>Register Complaint</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Fill out the details below. Our AI will analyze your issue for quick resolution.</p>

      {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.3)' }}>{error}</div>}

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="input-group">
              <label>Full Name</label>
              <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Email Address</label>
              <input type="email" name="email" className="input-field" value={formData.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="input-group">
            <label>Complaint Title</label>
            <input type="text" name="title" className="input-field" value={formData.title} onChange={handleChange} required />
          </div>

          <div className="input-group">
            <label>Description</label>
            <textarea 
              name="description" 
              className="input-field" 
              value={formData.description} 
              onChange={handleChange} 
              required 
              rows="4"
            ></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="input-group">
              <label>Category</label>
              <select name="category" className="input-field" value={formData.category} onChange={handleChange}>
                <option value="Water Supply">Water Supply</option>
                <option value="Electricity">Electricity</option>
                <option value="Road Maintenance">Road Maintenance</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="input-group">
              <label>Location / Address</label>
              <input type="text" name="location" className="input-field" value={formData.location} onChange={handleChange} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="button" onClick={handleAIAnalysis} disabled={analyzing} className="btn btn-secondary" style={{ flex: '1' }}>
              <Bot size={18} style={{ marginRight: '0.5rem' }} />
              {analyzing ? 'Analyzing...' : 'AI Analyze Issue'}
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ flex: '2' }}>
              <Send size={18} style={{ marginRight: '0.5rem' }} />
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>
        </form>

        {aiResult && (
          <div className="ai-box animate-fade-in" style={{ marginTop: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', marginBottom: '1rem' }}>
              <Bot size={20} /> AI Analysis Results
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div><strong>Priority:</strong> <span className={`badge ${aiResult.priority.toLowerCase()}`}>{aiResult.priority}</span></div>
              <div><strong>Department:</strong> {aiResult.department}</div>
            </div>
            <div style={{ marginBottom: '1rem' }}><strong>Summary:</strong> <span style={{ color: 'var(--text-muted)'}}>{aiResult.summary}</span></div>
            <div><strong>Auto-Response:</strong> <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', marginTop: '0.5rem', fontStyle: 'italic' }}>"{aiResult.autoResponse}"</div></div>
          </div>
        )}
      </div>
    </div>
  );
}
