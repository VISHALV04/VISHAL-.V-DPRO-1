import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [remarks, setRemarks] = useState('');
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    
    fetchApplications();
  }, [user, navigate]);

  const fetchApplications = async () => {
    try {
      const response = await fetch(`${API_URL}/applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setApplications(data);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, status) => {
    setActionLoading(true);
    try {
      const response = await fetch(`${API_URL}/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, adminRemarks: remarks })
      });
      if (response.ok) {
        alert(`Application ${status} successfully!`);
        setSelectedApplication(null);
        setRemarks('');
        fetchApplications();
      } else {
        alert('Failed to update application status');
      }
    } catch (error) {
      alert('Failed to update application status');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return <div className="loading">Loading applications...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Service Provider Applications</h1>
        <div className="user-info">
          <span>Admin Panel</span>
        </div>
      </header>
      
      <div className="dashboard-content">
        <div className="content-section">
      
          {applications.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '3rem',
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '15px',
              color: '#666'
            }}>
              <h3>No applications found</h3>
              <p>Service provider applications will appear here when submitted.</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 2fr',
              gap: '2rem',
              height: 'calc(100vh - 200px)'
            }}>
          <div className="applications-list">
            <h3>Applications ({applications.length})</h3>
            {applications.map(app => (
              <div 
                key={app._id} 
                className={`application-item ${selectedApplication?._id === app._id ? 'selected' : ''}`}
                onClick={() => setSelectedApplication(app)}
              >
                <div className="app-header">
                  <h4>{app.user?.name || 'Applicant'}</h4>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(app.status) }}
                  >
                    {app.status}
                  </span>
                </div>
                <p>Phone: {app.phone}</p>
                <p>Service: {app.serviceCategory}</p>
                <p>Submitted: {new Date(app.appliedAt || app.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
          
          {selectedApplication && (
            <div className="application-details">
              <h3>Application Details</h3>
              
              <div style={{
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '1.5rem',
                borderRadius: '10px',
                marginBottom: '1.5rem',
                border: '1px solid #e9ecef'
              }}>
                <h4 style={{color: '#333', marginBottom: '1rem'}}>Basic Information</h4>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                  <p><strong>Name:</strong> {selectedApplication.user?.name || 'N/A'}</p>
                  <p><strong>Phone:</strong> {selectedApplication.phone}</p>
                  <p><strong>Service:</strong> {selectedApplication.serviceCategory}</p>
                  <p><strong>Experience:</strong> {selectedApplication.experience} yrs</p>
                  <p><strong>Education:</strong> {selectedApplication.educationLevel}</p>
                  <p><strong>Availability:</strong> {selectedApplication.availability}</p>
                  <p><strong>Hourly Rate:</strong> ₹{selectedApplication.hourlyRate}/hr</p>
                </div>
                <div style={{marginTop: '1rem'}}>
                  <p><strong>Address:</strong> {selectedApplication.address}</p>
                  {selectedApplication.description && <p><strong>Description:</strong> {selectedApplication.description}</p>}
                </div>
                <div style={{marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                  <p><strong>Status:</strong> 
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      marginLeft: '0.5rem',
                      backgroundColor: getStatusColor(selectedApplication.status),
                      color: 'white'
                    }}>
                      {selectedApplication.status.toUpperCase()}
                    </span>
                  </p>
                  <p><strong>Submitted:</strong> {new Date(selectedApplication.appliedAt || selectedApplication.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              
              {selectedApplication.educationLevel === 'educated' && selectedApplication.mcqAnswers && (
                <div style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  padding: '1.5rem',
                  borderRadius: '10px',
                  marginBottom: '1.5rem',
                  border: '1px solid #e9ecef'
                }}>
                  <h4 style={{color: '#333', marginBottom: '1rem'}}>
                    📝 MCQ Assessment Results 
                    <span style={{
                      background: selectedApplication.mcqScore >= 3 ? '#28a745' : '#dc3545',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      marginLeft: '1rem'
                    }}>
                      Score: {selectedApplication.mcqScore}/5 ({Math.round((selectedApplication.mcqScore/5)*100)}%)
                    </span>
                  </h4>
                  
                  {selectedApplication.mcqAnswers.map((answer, index) => (
                    <div key={index} style={{
                      background: answer.isCorrect ? '#d4edda' : '#f8d7da',
                      padding: '1rem',
                      borderRadius: '8px',
                      marginBottom: '1rem',
                      border: `1px solid ${answer.isCorrect ? '#c3e6cb' : '#f5c6cb'}`,
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: answer.isCorrect ? '#28a745' : '#dc3545',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '1.2rem'
                      }}>
                        {answer.isCorrect ? '✓' : '✗'}
                      </div>
                      
                      <p style={{margin: '0 0 0.5rem 0', paddingRight: '40px'}}>
                        <strong>Q{index + 1}:</strong> {answer.question}
                      </p>
                      <p style={{margin: '0 0 0.5rem 0', color: answer.isCorrect ? '#155724' : '#721c24'}}>
                        <strong>Selected:</strong> {answer.selectedAnswer}
                      </p>
                      <p style={{margin: 0, color: '#155724'}}>
                        <strong>Correct Answer:</strong> {answer.correctAnswer}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              
              <div style={{
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '1.5rem',
                borderRadius: '10px',
                marginBottom: '1.5rem',
                border: '1px solid #e9ecef'
              }}>
                <h4 style={{color: '#333', marginBottom: '1rem'}}>📄 Uploaded Documents</h4>
                
                {/* Certificates */}
                <div style={{marginBottom: '1.5rem'}}>
                  <h5 style={{color: '#dc3545', marginBottom: '0.75rem'}}>📋 Certificates</h5>
                  {selectedApplication.certificates && selectedApplication.certificates.length > 0 ? (
                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem'}}>
                      {selectedApplication.certificates.map((url, index) => {
                        const isPDF = url.includes('/raw/') || url.endsWith('.pdf');
                        return isPDF ? (
                          <a key={index} href={url} target="_blank" rel="noopener noreferrer"
                            style={{display:'block', padding:'0.75rem', background:'#fff3cd', borderRadius:'8px', textAlign:'center', textDecoration:'none', color:'#856404', border:'1px solid #ffeaa7', fontWeight:'600'}}>
                            📄 Certificate {index + 1}
                          </a>
                        ) : (
                          <a key={index} href={url} target="_blank" rel="noopener noreferrer">
                            <img src={url} alt={`Certificate ${index + 1}`}
                              style={{width:'100%', height:'120px', objectFit:'cover', borderRadius:'8px', border:'2px solid #dee2e6', cursor:'pointer'}} />
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <p style={{color: '#dc3545', fontStyle: 'italic'}}>No certificates uploaded</p>
                  )}
                </div>

                {/* Experience Photos */}
                {selectedApplication.experiencePhotos && selectedApplication.experiencePhotos.length > 0 && (
                  <div style={{marginBottom: '1.5rem'}}>
                    <h5 style={{color: '#007bff', marginBottom: '0.75rem'}}>📸 Experience Photos</h5>
                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem'}}>
                      {selectedApplication.experiencePhotos.map((url, index) => (
                        <a key={index} href={url} target="_blank" rel="noopener noreferrer">
                          <img src={url} alt={`Experience ${index + 1}`}
                            style={{width:'100%', height:'120px', objectFit:'cover', borderRadius:'8px', border:'2px solid #dee2e6', cursor:'pointer'}} />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* License */}
                <div>
                  <h5 style={{color: '#28a745', marginBottom: '0.75rem'}}>🏆 Professional License</h5>
                  {selectedApplication.license ? (
                    (() => {
                      const isPDF = selectedApplication.license.includes('/raw/') || selectedApplication.license.endsWith('.pdf');
                      return isPDF ? (
                        <a href={selectedApplication.license} target="_blank" rel="noopener noreferrer"
                          style={{display:'inline-block', padding:'0.75rem 1.5rem', background:'#d4edda', borderRadius:'8px', textDecoration:'none', color:'#155724', border:'1px solid #c3e6cb', fontWeight:'600'}}>
                          📄 View License (PDF)
                        </a>
                      ) : (
                        <a href={selectedApplication.license} target="_blank" rel="noopener noreferrer">
                          <img src={selectedApplication.license} alt="License"
                            style={{maxWidth:'300px', borderRadius:'8px', border:'2px solid #dee2e6'}} />
                        </a>
                      );
                    })()
                  ) : (
                    <p style={{color: '#6c757d', fontStyle: 'italic'}}>No license uploaded</p>
                  )}
                </div>
              </div>
              
              {selectedApplication.adminRemarks && (
                <div className="detail-section">
                  <h4>Previous Remarks</h4>
                  <p>{selectedApplication.adminRemarks}</p>
                </div>
              )}
              
              <div style={{
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '1.5rem',
                borderRadius: '10px',
                border: '1px solid #e9ecef'
              }}>
                <h4 style={{color: '#333', marginBottom: '1rem'}}>⚙️ Admin Decision</h4>
                
                <textarea
                  placeholder="Add remarks or feedback for the applicant (optional)"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
                
                <div style={{display: 'flex', gap: '1rem', justifyContent: 'center'}}>
                  <button
                    onClick={() => handleStatusUpdate(selectedApplication._id, 'approved')}
                    disabled={actionLoading}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: actionLoading ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      fontSize: '1rem'
                    }}
                  >
                    ✅ Approve Application
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(selectedApplication._id, 'rejected')}
                    disabled={actionLoading}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: actionLoading ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      fontSize: '1rem'
                    }}
                  >
                    ❌ Reject Application
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(selectedApplication._id, 'pending')}
                    disabled={actionLoading}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#ffc107',
                      color: '#212529',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: actionLoading ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      fontSize: '1rem'
                    }}
                  >
                    ⏳ Mark as Pending
                  </button>
                </div>
              </div>
            </div>
          )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminApplications;