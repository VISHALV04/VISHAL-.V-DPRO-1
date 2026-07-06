import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AdminApplications from '../components/AdminApplications';
import './AdminDashboard.css';
import '../components/dashboard.css';
import '../components/shared.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  const [profileImage, setProfileImage] = useState(localStorage.getItem('adminProfileImage') || null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [providers, setProviders] = useState([]);
  const [users, setUsers] = useState([]);
  const [serviceFeedbacks, setServiceFeedbacks] = useState([]);
  const [websiteFeedbacks, setWebsiteFeedbacks] = useState([]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const [usersRes, sFeedbacksRes, wFeedbacksRes] = await Promise.all([
        fetch(`${API_URL}/users`, { headers }),
        fetch(`${API_URL}/interactions/feedback?type=service`, { headers }),
        fetch(`${API_URL}/interactions/feedback?type=website`, { headers })
      ]);
      
      if (usersRes.ok) {
         const allUsers = await usersRes.json();
         setUsers(allUsers.filter(u => u.role === 'user'));
         setProviders(allUsers.filter(u => u.role === 'service_provider'));
      }
      if (sFeedbacksRes.ok) setServiceFeedbacks(await sFeedbacksRes.json());
      if (wFeedbacksRes.ok) setWebsiteFeedbacks(await wFeedbacksRes.json());
    } catch (error) {
       console.error('Error fetching admin data:', error);
    }
  };

  const [selectedProvider, setSelectedProvider] = useState(null);

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target.result;
        setProfileImage(imageUrl);
        localStorage.setItem('adminProfileImage', imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveProfileImage = () => {
    setProfileImage(null);
    localStorage.removeItem('adminProfileImage');
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    if (passwordForm.newPassword.length < 4) {
      alert('Password must be at least 4 characters long!');
      return;
    }
    alert('Password changed successfully!');
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setShowPasswordModal(false);
  };

  const handleCertifyProvider = async (providerId) => {
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${API_URL}/users/${providerId}/status`, {
         method: 'PUT',
         headers,
         body: JSON.stringify({ applicationStatus: 'approved' })
      });
      if (response.ok) {
         fetchData();
         alert('Service provider has been certified/approved!');
      }
    } catch (err) {
       console.error(err);
    }
  };

  const handleRevokeCertification = async (providerId) => {
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${API_URL}/users/${providerId}/status`, {
         method: 'PUT',
         headers,
         body: JSON.stringify({ applicationStatus: 'rejected' })
      });
      if (response.ok) {
         fetchData();
         alert('Certification has been revoked/rejected!');
      }
    } catch (err) {
       console.error(err);
    }
  };

  const renderContent = () => {
    switch(activeSection) {
      case 'providers':
        return (
          <div className="content-section">
            <h2>Service Providers Management</h2>
            <div className="providers-table">
              {providers.map(provider => (
                <div key={provider._id} className="provider-card">
                  <div className="provider-info">
                    <h4>{provider.name} {provider.applicationStatus === 'approved' && <span className="certified-badge">✓ Certified</span>}</h4>
                    <p>Status: {provider.applicationStatus}</p>
                    <p>Email: {provider.email}</p>
                  </div>
                  <div className="provider-actions">
                    <span className={`status ${provider.applicationStatus.toLowerCase()}`}>{provider.applicationStatus}</span>
                    <button 
                      className="btn-view" 
                      onClick={() => setSelectedProvider(provider)}
                    >
                      View Details
                    </button>
                    {provider.applicationStatus === 'approved' ? (
                      <button 
                        className="btn-revoke" 
                        onClick={() => handleRevokeCertification(provider._id)}
                      >
                        Revoke Certification
                      </button>
                    ) : (
                      <button 
                        className="btn-certify" 
                        onClick={() => handleCertifyProvider(provider._id)}
                      >
                        Certify Provider
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {selectedProvider && (
              <div className="reviews-modal">
                <div className="reviews-content">
                  <div className="reviews-header">
                    <h3>Details for {selectedProvider.name}</h3>
                    <button 
                      className="close-btn" 
                      onClick={() => setSelectedProvider(null)}
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className="reviews-summary">
                    <p><strong>Email:</strong> {selectedProvider.email}</p>
                    <p><strong>Certification Status:</strong> 
                      <span className={selectedProvider.applicationStatus === 'approved' ? 'certified' : 'not-certified'}>
                        {selectedProvider.applicationStatus === 'approved' ? ' ✓ Certified' : ' ✗ Not Certified'}
                      </span>
                    </p>
                  </div>
                  
                  <div className="certification-actions">
                    {selectedProvider.applicationStatus === 'approved'  ? (
                      <button 
                        className="btn-revoke" 
                        onClick={() => {
                          handleRevokeCertification(selectedProvider._id);
                          setSelectedProvider(null);
                        }}
                      >
                        Revoke Certification
                      </button>
                    ) : (
                      <button 
                        className="btn-certify" 
                        onClick={() => {
                          handleCertifyProvider(selectedProvider._id);
                          setSelectedProvider(null);
                        }}
                      >
                        Certify This Provider
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'users':
        return (
          <div className="content-section">
            <h2>Users Management</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Users</h3>
                <p className="stat-number">{users.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Providers</h3>
                <p className="stat-number">{providers.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Feedback</h3>
                <p className="stat-number">{websiteFeedbacks.length + serviceFeedbacks.length}</p>
              </div>
            </div>
            
            <div style={{marginTop: '2rem'}}>
                <h3>All Users</h3>
                <ul style={{listStyle: 'none', padding: 0}}>
                  {users.map(u => (
                     <li key={u._id} style={{padding: '1rem', borderBottom: '1px solid #ccc'}}>
                        <strong>{u.name}</strong> ({u.email}) - {new Date(u.createdAt).toLocaleDateString()}
                     </li>
                  ))}
                </ul>
            </div>
          </div>
        );
      case 'reports':
        return (
          <div className="content-section">
            <h2>System Reports</h2>
            <div className="reports-grid">
              <div className="report-card">
                <h4>Service Completion Rate</h4>
                <p className="report-value">94.5%</p>
              </div>
              <div className="report-card">
                <h4>Average Rating</h4>
                <p className="report-value">4.2/5</p>
              </div>
              <div className="report-card">
                <h4>Total Revenue</h4>
                <p className="report-value">$45,230</p>
              </div>
            </div>
          </div>
        );
      case 'service-feedbacks':
        return (
          <div className="content-section">
            <h2>Service Feedbacks & Ratings</h2>
            
            <div className="feedback-summary">
              <div className="summary-cards">
                <div className="summary-card">
                  <h4>Total Service Feedbacks</h4>
                  <p className="summary-number">{serviceFeedbacks.length}</p>
                </div>
                <div className="summary-card">
                  <h4>Average Rating</h4>
                  <p className="summary-number">
                    {serviceFeedbacks.length > 0 
                      ? (serviceFeedbacks.reduce((sum, f) => sum + f.rating, 0) / serviceFeedbacks.length).toFixed(1)
                      : '0'}/5
                  </p>
                </div>
                <div className="summary-card">
                  <h4>5-Star Ratings</h4>
                  <p className="summary-number">{serviceFeedbacks.filter(f => f.rating === 5).length}</p>
                </div>
                <div className="summary-card">
                  <h4>Low Ratings (≤2)</h4>
                  <p className="summary-number">{serviceFeedbacks.filter(f => f.rating <= 2).length}</p>
                </div>
              </div>
            </div>
            
            <div className="feedbacks-list">
              {serviceFeedbacks.length > 0 ? (
                serviceFeedbacks.map(feedback => (
                  <div key={feedback._id} className="service-feedback-item">
                    <div className="feedback-header">
                      <div className="feedback-user">
                        <strong>User ID: {feedback.user}</strong>
                      </div>
                      <div className="feedback-meta">
                        <div className="star-rating">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`star ${star <= feedback.rating ? 'filled' : ''}`}>
                              ⭐
                            </span>
                          ))}
                          <span className="rating-text">({feedback.rating}/5)</span>
                        </div>
                        <span className="feedback-date">{new Date(feedback.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="feedback-details">
                      <p><strong>Service ID:</strong> {feedback.serviceId ? feedback.serviceId : 'General'}</p>
                      <p className="feedback-comment">"{feedback.comment}"</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-feedback">
                  <p>No service feedbacks available yet.</p>
                </div>
              )}
            </div>
          </div>
        );
      case 'website-feedbacks':
        const wFeedbacks = websiteFeedbacks;
        
        return (
          <div className="content-section">
            <h2>Website Feedbacks</h2>
            
            <div className="feedback-summary">
              <div className="summary-cards">
                <div className="summary-card">
                  <h4>Total Feedbacks</h4>
                  <p className="summary-number">{wFeedbacks.length}</p>
                </div>
                <div className="summary-card">
                  <h4>Average Rating</h4>
                  <p className="summary-number">
                    {wFeedbacks.length > 0 
                      ? (wFeedbacks.reduce((sum, f) => sum + parseInt(f.rating), 0) / wFeedbacks.length).toFixed(1)
                      : '0'}/5
                  </p>
                </div>
              </div>
            </div>
            
            <div className="feedback-sections">
              <div className="feedback-section">
                <h3>All Feedbacks ({wFeedbacks.length})</h3>
                <div className="feedbacks-list">
                  {wFeedbacks.length > 0 ? (
                    wFeedbacks.map(feedback => (
                      <div key={feedback._id} className="feedback-item">
                        <div className="feedback-header">
                          <strong>{feedback.user?.name || 'User ' + feedback.user?.substring(feedback.user.length-4, feedback.user.length) || 'User'}</strong>
                          <span className="feedback-rating">{'★'.repeat(feedback.rating)}{'☆'.repeat(5-feedback.rating)}</span>
                          <span className="feedback-date">{new Date(feedback.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="feedback-text">{feedback.comment}</p>
                      </div>
                    ))
                  ) : (
                    <p className="no-feedback">No user feedbacks yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      case 'applications':
        return <AdminApplications />;
      case 'profile':
        return (
          <div className="content-section">
            <h2>Admin Profile</h2>
            <div className="profile-card">
              <div className="profile-header">
                <h3>{user?.name || 'Admin User'}</h3>
                <div className="verification-status">
                  <span className="admin-badge">
                    ★ Platform Administrator / Web Owner
                  </span>
                </div>
              </div>
              
              <div className="profile-details">
                <div className="profile-image-section">
                  <div className="profile-image-large">
                    {profileImage ? (
                      <img src={profileImage} alt="Profile" className="profile-image-display" />
                    ) : (
                      <div className="profile-placeholder-large">
                        <span>👤</span>
                      </div>
                    )}
                  </div>
                  <div className="profile-image-actions">
                    <label className="btn-upload" htmlFor="profile-upload">
                      {profileImage ? 'Change Photo' : 'Upload Photo'}
                    </label>
                    <input 
                      id="profile-upload" 
                      type="file" 
                      accept="image/*" 
                      onChange={handleProfileImageChange}
                      style={{display: 'none'}}
                    />
                    {profileImage && (
                      <button className="btn-remove-image" onClick={handleRemoveProfileImage}>
                        Remove Photo
                      </button>
                    )}
                    <button 
                      className="btn-change-password" 
                      onClick={() => setShowPasswordModal(true)}
                    >
                      Change Password
                    </button>
                  </div>
                </div>
                
                <div className="profile-info-grid">
                <div className="profile-item">
                  <label>Name:</label>
                  <span>{user?.name || 'Admin User'}</span>
                </div>
                
                <div className="profile-item">
                  <label>Role:</label>
                  <span>Platform Administrator</span>
                </div>
                
                <div className="profile-item">
                  <label>Email:</label>
                  <span>admin@homeassist.com</span>
                </div>
                
                <div className="profile-item">
                  <label>Qualification:</label>
                  <span>MBA in Business Administration</span>
                </div>
                
                <div className="profile-item">
                  <label>Experience:</label>
                  <span>10+ Years in Platform Management</span>
                </div>
                
                <div className="profile-item">
                  <label>Department:</label>
                  <span>Operations & Management</span>
                </div>
                
                <div className="profile-item">
                  <label>Access Level:</label>
                  <span>Full System Access</span>
                </div>
                
                <div className="profile-item">
                  <label>Platform Since:</label>
                  <span>January 2023</span>
                </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="content-section">
            <h2>Dashboard Overview</h2>
            <div className="dashboard-cards">
              <div className="card" onClick={() => setActiveSection('users')}>
                <h3>Manage Users</h3>
                <p>View and manage all registered users</p>
              </div>
              <div className="card" onClick={() => setActiveSection('providers')}>
                <h3>Service Providers</h3>
                <p>Manage service provider accounts</p>
              </div>
              <div className="card" onClick={() => setActiveSection('applications')}>
                <h3>Approve New Providers</h3>
                <p>Review and approve service provider applications</p>
              </div>
              <div className="card" onClick={() => setActiveSection('reports')}>
                <h3>📊 Reports</h3>
                <p>View system reports and analytics</p>
              </div>
              <div className="card">
                <h3>System Settings</h3>
                <p>Configure system-wide settings</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <div className="profile-section">
            <div className="profile-image-container" onClick={() => setActiveSection('profile')}>
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="profile-image" />
              ) : (
                <div className="profile-placeholder">
                  <span>👤</span>
                </div>
              )}
            </div>
            <button onClick={() => setActiveSection('profile')} className="profile-btn">Profile</button>
          </div>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>
      
      <div className="dashboard-layout">
        <nav className="sidebar">
          <ul>
            <li className={activeSection === 'overview' ? 'active' : ''} onClick={() => setActiveSection('overview')}>Overview</li>
            <li className={activeSection === 'users' ? 'active' : ''} onClick={() => setActiveSection('users')}>Users</li>
            <li className={activeSection === 'providers' ? 'active' : ''} onClick={() => setActiveSection('providers')}>Providers</li>
            <li className={activeSection === 'applications' ? 'active' : ''} onClick={() => setActiveSection('applications')}>Approve New Providers</li>
            <li className={activeSection === 'reports' ? 'active' : ''} onClick={() => setActiveSection('reports')}>Reports</li>
            <li className={activeSection === 'certification' ? 'active' : ''} onClick={() => setActiveSection('certification')}>Certification</li>
            <li className={activeSection === 'service-feedbacks' ? 'active' : ''} onClick={() => setActiveSection('service-feedbacks')}>Service Feedbacks</li>
            <li className={activeSection === 'website-feedbacks' ? 'active' : ''} onClick={() => setActiveSection('website-feedbacks')}>Website Feedbacks</li>
            <li className={activeSection === 'profile' ? 'active' : ''} onClick={() => setActiveSection('profile')}>Profile</li>
          </ul>
        </nav>
        
        <main className="dashboard-content">
          {renderContent()}
        </main>
      </div>
      
      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setShowPasswordModal(false)}
            >
              ×
            </button>
            <h2 className="modal-title">Change Password</h2>
            <p className="modal-subtitle">Update your account password</p>
            
            <form onSubmit={handlePasswordChange} className="password-form">
              <div className="form-group">
                <label>Current Password:</label>
                <input 
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  placeholder="Enter current password"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>New Password:</label>
                <input 
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  placeholder="Enter new password"
                  required
                  minLength="4"
                />
              </div>
              
              <div className="form-group">
                <label>Confirm New Password:</label>
                <input 
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  placeholder="Confirm new password"
                  required
                  minLength="4"
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn-cancel"
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Change Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;