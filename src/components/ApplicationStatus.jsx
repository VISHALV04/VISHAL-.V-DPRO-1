import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ApplicationStatus = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'service_provider') {
      navigate('/');
      return;
    }
    
    fetchApplicationStatus();
  }, [user, navigate]);

  const fetchApplicationStatus = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/applications/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        // Backend returns single object or { status: 'none' }
        if (data && data.status !== 'none' && data._id) {
          setStatus(data);
        } else {
          setStatus(null);
        }
      }
    } catch (error) {
      console.error('Failed to fetch application status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading application status...</div>;
  }

  if (!status) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Application Status</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        
        <div className="dashboard-content">
          <div className="content-section">
            <div className="card" style={{maxWidth: '600px', margin: '2rem auto', textAlign: 'center'}}>
              <h2>No Application Found</h2>
              <p style={{color: '#666', margin: '2rem 0'}}>You haven't submitted an application yet.</p>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/service-provider-application')}
                style={{padding: '15px 30px'}}
              >
                Start Application
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'approved': return '#28a745';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'pending':
        return 'Your application is under review. We will notify you once it has been processed.';
      case 'approved':
        return 'Congratulations! Your application has been approved. You can now access the service provider dashboard.';
      case 'rejected':
        return 'Unfortunately, your application has been rejected. Please contact support for more information.';
      default:
        return 'Unknown status';
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Application Status</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
        </div>
      </header>
      
      <div className="dashboard-content">
        <div className="content-section">
          <div className="card" style={{maxWidth: '600px', margin: '2rem auto', textAlign: 'center'}}>
            <h2 style={{marginBottom: '2rem'}}>Service Provider Application</h2>
            
            <div style={{margin: '2rem 0'}}>
              <div 
                style={{
                  display: 'inline-block',
                  padding: '15px 30px',
                  backgroundColor: getStatusColor(status.status),
                  color: 'white',
                  borderRadius: '25px',
                  fontSize: '1.2rem',
                  fontWeight: 'bold',
                  marginBottom: '2rem'
                }}
              >
                {status.status.toUpperCase()}
              </div>
              
              <p style={{fontSize: '1.1rem', lineHeight: '1.6', color: '#333', margin: '2rem 0'}}>
                {getStatusMessage(status.status)}
              </p>
              
              <div style={{
                background: '#f8f9fa',
                padding: '2rem',
                borderRadius: '10px',
                textAlign: 'left',
                margin: '2rem 0'
              }}>
                <div style={{marginBottom: '1rem'}}>
                  <strong>Submitted:</strong> {new Date(status.appliedAt || status.createdAt || Date.now()).toLocaleDateString()}
                </div>
                {status.reviewedAt && (
                  <div style={{marginBottom: '1rem'}}>
                    <strong>Reviewed:</strong> {new Date(status.reviewedAt).toLocaleDateString()}
                  </div>
                )}
                {status.adminRemarks && (
                  <div style={{
                    background: '#fff3cd',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #ffeaa7',
                    marginTop: '1rem'
                  }}>
                    <strong style={{color: '#856404'}}>Admin Remarks:</strong>
                    <p style={{color: '#856404', margin: '0.5rem 0 0 0'}}>{status.adminRemarks}</p>
                  </div>
                )}
              </div>
            </div>
            
            {status.status === 'approved' && (
              <div style={{margin: '2rem 0'}}>
                <div style={{
                  background: '#d4edda',
                  padding: '1.5rem',
                  borderRadius: '10px',
                  border: '1px solid #c3e6cb',
                  marginBottom: '1.5rem'
                }}>
                  <h4 style={{color: '#155724', margin: '0 0 0.5rem 0'}}>🎉 Congratulations!</h4>
                  <p style={{color: '#155724', margin: 0}}>
                    Your application has been approved by the admin. You can now access the service provider dashboard and start providing services.
                  </p>
                </div>
                
                <div style={{textAlign: 'center'}}>
                  <p style={{fontSize: '1.1rem', marginBottom: '1.5rem', color: '#333'}}>
                    Admin has approved your application. Would you like to proceed to the website?
                  </p>
                  
                  <div style={{display: 'flex', gap: '1rem', justifyContent: 'center'}}>
                    <button 
                      className="btn btn-primary"
                      onClick={() => navigate('/service-dashboard')}
                      style={{padding: '15px 30px', fontSize: '1.1rem'}}
                    >
                      ✅ Yes, Proceed to Dashboard
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => navigate('/')}
                      style={{padding: '15px 30px', fontSize: '1.1rem'}}
                    >
                      ❌ No, Go to Home
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {status.status === 'rejected' && (
              <button 
                className="btn btn-secondary"
                onClick={() => navigate('/service-provider-application')}
                style={{padding: '15px 30px', fontSize: '1.1rem'}}
              >
                🔄 Reapply
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationStatus;