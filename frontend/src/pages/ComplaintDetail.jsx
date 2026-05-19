import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Bot, MapPin, Clock, ArrowLeft, RefreshCw } from 'lucide-react';
import api from '../utils/api';

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [aiResult, setAiResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await api.get('/complaints');
      // For simplicity, we fetch all and find by ID (if no direct route exists)
      const found = response.data.find(c => c._id === id);
      if (found) setComplaint(found);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      const response = await api.put(`/complaints/${id}`, { status: newStatus });
      setComplaint(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleAIAnalysis = async () => {
    setAnalyzing(true);
    try {
      const response = await api.post('/ai/analyze', {
        title: complaint.title,
        description: complaint.description,
        category: complaint.category
      });
      setAiResult(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>;
  if (!complaint) return <div style={{ textAlign: 'center', padding: '3rem' }}>Complaint not found.</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <button onClick={() => navigate('/dashboard')} className="btn" style={{ background: 'transparent', padding: 0, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
        <div>
          <div className="glass-panel" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <span className={`badge ${complaint.status.toLowerCase()}`}>{complaint.status}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} /> {new Date(complaint.createdAt).toLocaleString()}
              </span>
            </div>

            <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>{complaint.title}</h1>
            
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={18} color="var(--primary)" /> {complaint.location}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span style={{ color: 'var(--primary)' }}>#</span> {complaint.category}</span>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px', lineHeight: '1.7', color: 'var(--text-main)', marginBottom: '2rem' }}>
              {complaint.description}
            </div>

            <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div><strong>Reported by:</strong> {complaint.name}</div>
              <div style={{ color: 'var(--text-muted)' }}>({complaint.email})</div>
            </div>
          </div>
        </div>

        <div>
          <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Update Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {['Pending', 'In Progress', 'Resolved'].map(status => (
                <button 
                  key={status}
                  onClick={() => updateStatus(status)}
                  disabled={updating || complaint.status === status}
                  className={`btn ${complaint.status === status ? 'btn-secondary' : ''}`}
                  style={{ 
                    border: complaint.status === status ? `1px solid var(--primary)` : '1px solid var(--border-color)',
                    background: complaint.status === status ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                    justifyContent: 'flex-start'
                  }}
                >
                  {updating && complaint.status !== status ? <RefreshCw size={18} className="spin" /> : null}
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Bot size={22} color="var(--primary)" /> AI Assistant
            </h3>
            
            {!aiResult ? (
              <button onClick={handleAIAnalysis} disabled={analyzing} className="btn btn-primary" style={{ width: '100%' }}>
                {analyzing ? 'Analyzing...' : 'Generate AI Analysis'}
              </button>
            ) : (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div><strong>Priority:</strong> <span className={`badge ${aiResult.priority.toLowerCase()}`}>{aiResult.priority}</span></div>
                <div><strong>Department:</strong> <span style={{ color: 'var(--secondary)' }}>{aiResult.department}</span></div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>Summary:</strong> {aiResult.summary}</div>
                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px', fontSize: '0.9rem', fontStyle: 'italic', borderLeft: '3px solid var(--primary)' }}>
                  "{aiResult.autoResponse}"
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
