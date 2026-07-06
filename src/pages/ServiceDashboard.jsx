import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './ServiceDashboard.css';
import '../components/dashboard.css';
import '../components/shared.css';

const ServiceDashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [services, setServices] = useState([]);
  const [complaints, setComplaints] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleProfileImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('profileImage', file);
      const response = await fetch(`${API_URL}/upload/profile`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });
      if (response.ok) {
        const data = await response.json();
        setProfileImage(data.profileImage);
      } else {
        alert('Failed to upload profile photo');
      }
    } catch (err) {
      console.error('Profile upload error:', err);
    }
  };

  useEffect(() => {
    if (user && user.role === 'service_provider') {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
     try {
        const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

        const [servicesRes, complaintsRes] = await Promise.all([
          fetch(`${API_URL}/services?provider=${user._id}`, { headers }),
          fetch(`${API_URL}/interactions/complaint`, { headers }) // Provider only sees requests assigned to them, or open requests? 
          // Assuming the backend doesn't filter by assignment yet, but let's fetch
        ]);

        if (servicesRes.ok) setServices(await servicesRes.json());
        if (complaintsRes.ok) setComplaints(await complaintsRes.json());

     } catch (err) {
        console.error(err);
     }
  };

  // Filter states
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedTown, setSelectedTown] = useState('');

  // Get unique districts and towns
  const districts = [...new Set(complaints.map(c => c.district))];
  const towns = selectedDistrict 
    ? [...new Set(complaints.filter(c => c.district === selectedDistrict).map(c => c.town))]
    : [];

  // Filter complaints based on selected district and town
  const filteredComplaints = complaints.filter(complaint => {
    if (selectedDistrict && complaint.district !== selectedDistrict) return false;
    if (selectedTown && complaint.town !== selectedTown) return false;
    return true;
  });

  // Handle district change
  const handleDistrictChange = (district) => {
    setSelectedDistrict(district);
    setSelectedTown(''); // Reset town when district changes
  };

  const [newService, setNewService] = useState({ name: '', price: '', description: '' });

  const [websiteFeedback, setWebsiteFeedback] = useState({
    rating: 5,
    category: '',
    feedback: ''
  });

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      const response = await fetch(`${API_URL}/services`, {
         method: 'POST',
         headers,
         body: JSON.stringify({
           name: newService.name,
           title: newService.name,
           serviceType: newService.name,
           description: newService.description,
           location: 'Global',
           status: 'active'
         })
      });
      if (response.ok) {
         fetchDashboardData();
         setNewService({ name: '', price: '', description: '' });
         alert('Service added successfully!');
      } else {
         const data = await response.json();
         alert(`Error: ${data.message}`);
      }
    } catch (err) {
       console.error(err);
    }
  };

  const handleWebsiteFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` };
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      const response = await fetch(`${API_URL}/interactions/feedback`, {
         method: 'POST',
         headers,
         body: JSON.stringify({
            type: 'website',
            rating: websiteFeedback.rating,
            comment: websiteFeedback.feedback + ` (Category: ${websiteFeedback.category})`
         })
      });
      if (response.ok) {
        setWebsiteFeedback({ rating: 5, category: '', feedback: '' });
        alert('Thank you for your feedback! It has been submitted successfully.');
      }
    } catch (error) {
       console.error(error);
    }
  };

  const handleRemoveProfileImage = () => {
    setProfileImage(null);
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

  const renderContent = () => {
    switch(activeSection) {
      case 'services':
        return (
          <div className="content-section">
            <h2>My Services</h2>
            <form onSubmit={handleServiceSubmit} className="service-form">
              <div className="form-group">
                <label>Service Name:</label>
                <input 
                  type="text"
                  value={newService.name}
                  onChange={(e) => setNewService({...newService, name: e.target.value})}
                  placeholder="e.g., Basic Plumbing"
                  required
                />
              </div>
              <div className="form-group">
                <label>Price:</label>
                <input 
                  type="text"
                  value={newService.price}
                  onChange={(e) => setNewService({...newService, price: e.target.value})}
                  placeholder="e.g., $50"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description:</label>
                <textarea 
                  value={newService.description}
                  onChange={(e) => setNewService({...newService, description: e.target.value})}
                  placeholder="Describe your service..."
                />
              </div>
              <button type="submit" className="btn-submit">Add Service</button>
            </form>
            
            <h3>Current Services</h3>
            <div className="services-list">
              {services.map(service => (
                <div key={service._id} className="service-item">
                  <div className="service-info">
                    <h4>{service.title}</h4>
                    <p>Status: {service.status}</p>
                  </div>
                  <div className="service-actions">
                    <span className={`status ${service.status.toLowerCase()}`}>{service.status}</span>
                    <button className="btn-edit" onClick={() => alert('Editing Not Yet Supported!')}>Edit</button>
                    <button className="btn-delete" onClick={async () => {
                       if(window.confirm('Delete service?')) {
                          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                          const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
                          await fetch(`${API_URL}/services/${service._id}`, { method: 'DELETE', headers });
                          fetchDashboardData();
                       }
                    }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'requests':
        return (
          <div className="content-section">
            <h2>Service Complaints</h2>
            
            {/* Filter Panel */}
            <div className="filter-panel">
              <div className="filter-group">
                <label>District:</label>
                <select 
                  value={selectedDistrict} 
                  onChange={(e) => handleDistrictChange(e.target.value)}
                >
                  <option value="">All Districts</option>
                  {districts.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
              
              <div className="filter-group">
                <label>Town:</label>
                <select 
                  value={selectedTown} 
                  onChange={(e) => setSelectedTown(e.target.value)}
                  disabled={!selectedDistrict}
                >
                  <option value="">All Towns</option>
                  {towns.map(town => (
                    <option key={town} value={town}>{town}</option>
                  ))}
                </select>
              </div>
              
              <div className="filter-info">
                <span>Showing {filteredComplaints.length} complaints</span>
              </div>
            </div>
            
            {/* Complaints List */}
            <div className="requests-list">
              {filteredComplaints.length > 0 ? (
                filteredComplaints.map(complaint => (
                  <div key={complaint._id} className="request-item">
                    <div className="request-info">
                      <h4>{complaint.serviceType} - {complaint.title}</h4>
                      <p><strong>Customer ID:</strong> {complaint.user}</p>
                      <p><strong>Location:</strong> {complaint.town}, {complaint.district}</p>
                      <p><strong>Date:</strong> {new Date(complaint.createdAt).toLocaleDateString()}</p>
                      <p><strong>Description:</strong> {complaint.description}</p>
                    </div>
                    <div className="request-actions">
                      <span className={`status ${complaint.status.toLowerCase()}`}>{complaint.status}</span>
                      {complaint.status === 'pending' && (
                         <>
                            <button className="btn-accept" onClick={async () => {
                               const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                               await fetch(`${API_URL}/interactions/complaint/${complaint._id}/status`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
                                  body: JSON.stringify({ status: 'resolved' })
                               });
                               fetchDashboardData();
                            }}>Accept</button>
                         </>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-complaints">
                  <p>No complaints found for the selected location.</p>
                </div>
              )}
            </div>
          </div>
        );
      case 'schedule':
        return (
          <div className="content-section">
            <h2>My Schedule</h2>
            <div className="schedule-grid">
              <div className="schedule-item">
                <h4>Today</h4>
                <div className="appointment">
                  <p>10:00 AM - Alice Johnson (Plumbing)</p>
                  <p>2:00 PM - Bob Smith (Emergency Repair)</p>
                </div>
              </div>
              <div className="schedule-item">
                <h4>Tomorrow</h4>
                <div className="appointment">
                  <p>9:00 AM - Carol Davis (Maintenance)</p>
                  <p>3:00 PM - David Wilson (Installation)</p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'earnings':
        return (
          <div className="content-section">
            <h2>Earnings & Analytics</h2>
            <div className="earnings-grid">
              <div className="earning-card">
                <h4>This Month</h4>
                <p className="earning-amount">$2,450</p>
              </div>
              <div className="earning-card">
                <h4>Total Earnings</h4>
                <p className="earning-amount">$15,230</p>
              </div>
              <div className="earning-card">
                <h4>Completed Jobs</h4>
                <p className="earning-amount">47</p>
              </div>
              <div className="earning-card">
                <h4>Average Rating</h4>
                <p className="earning-amount">4.8/5</p>
              </div>
            </div>
          </div>
        );
      case 'customer-feedback':
        const myFeedbacks = []; // we don't fetch service feedbacks for this provider right now
        
        return (
          <div className="content-section">
            <h2>⭐ Customer Feedback & Ratings</h2>
            
            <div className="feedback-summary">
              <div className="summary-cards">
                <div className="summary-card">
                  <h4>Total Feedbacks</h4>
                  <p className="summary-number">{myFeedbacks.length}</p>
                </div>
                <div className="summary-card">
                  <h4>Average Rating</h4>
                  <p className="summary-number">
                    {myFeedbacks.length > 0 
                      ? (myFeedbacks.reduce((sum, f) => sum + f.rating, 0) / myFeedbacks.length).toFixed(1)
                      : '0'}/5
                  </p>
                </div>
                <div className="summary-card">
                  <h4>5-Star Ratings</h4>
                  <p className="summary-number">{myFeedbacks.filter(f => f.rating === 5).length}</p>
                </div>
                <div className="summary-card">
                  <h4>Recent Feedback</h4>
                  <p className="summary-number">{myFeedbacks.filter(f => {
                    const feedbackDate = new Date(f.date);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return feedbackDate >= weekAgo;
                  }).length}</p>
                </div>
              </div>
            </div>
            
            <div className="feedbacks-list">
              {myFeedbacks.length > 0 ? (
                myFeedbacks.map((feedback, idx) => (
                  <div key={`${feedback.serviceId}-${idx}`} className="service-feedback-item">
                    <div className="feedback-header">
                      <div className="feedback-user">
                        <strong>{feedback.userName}</strong>
                        <span className="service-type-badge">{feedback.serviceType}</span>
                      </div>
                      <div className="feedback-meta">
                        <div className="star-rating">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`star ${star <= feedback.rating ? 'filled' : ''}`}>
                              ★
                            </span>
                          ))}
                          <span className="rating-text">({feedback.rating}/5)</span>
                        </div>
                        <span className="feedback-date">{feedback.date}</span>
                      </div>
                    </div>
                    <div className="feedback-details">
                      <p><strong>Service ID:</strong> {feedback.serviceId}</p>
                      <p className="feedback-comment">"{feedback.comment}"</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-feedback">
                  <p>No customer feedback received yet. Complete more services to receive ratings!</p>
                </div>
              )}
            </div>
          </div>
        );
      case 'profile':
        return (
          <div className="content-section">
            <h2>Service Provider Profile</h2>
            <div className="profile-card">
              <div className="profile-header">
                <h3>{user?.name || 'Service Provider'}</h3>
                <div className="verification-status">
                  <span className="verified-badge">
                    ✓ Verified Certified Service Provider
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
                    <label className="btn-upload" htmlFor="provider-profile-upload">
                      📷 {profileImage ? 'Change Photo' : 'Upload Photo'}
                    </label>
                    <input 
                      id="provider-profile-upload" 
                      type="file" 
                      accept="image/*" 
                      onChange={handleProfileImageChange}
                      style={{display: 'none'}}
                    />
                    {profileImage && (
                      <button className="btn-remove-image" onClick={handleRemoveProfileImage}>
                        🗑️ Remove Photo
                      </button>
                    )}
                    <button 
                      className="btn-change-password" 
                      onClick={() => setShowPasswordModal(true)}
                    >
                      🔒 Change Password
                    </button>
                  </div>
                </div>
                
                <div className="profile-info-grid">
                <div className="profile-item">
                  <label>Name:</label>
                  <span>{user?.name || 'Service Provider'}</span>
                </div>
                
                <div className="profile-item">
                  <label>Phone Number:</label>
                  <span>+91 98765 43210</span>
                </div>
                
                <div className="profile-item">
                  <label>Aadhar Number:</label>
                  <span>67777*****</span>
                </div>
                
                <div className="profile-item">
                  <label>Service Category:</label>
                  <span>Plumbing & Electrical</span>
                </div>
                
                <div className="profile-item">
                  <label>Experience:</label>
                  <span>5+ Years</span>
                </div>
                
                <div className="profile-item">
                  <label>Rating:</label>
                  <span>4.8/5 ⭐</span>
                </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'website-feedback':
        return (
          <div className="content-section">
            <h2>💬 Give Feedback About Website</h2>
            <form onSubmit={handleWebsiteFeedbackSubmit} className="feedback-form">
              <div className="form-group">
                <label>Overall Rating:</label>
                <select 
                  value={websiteFeedback.rating} 
                  onChange={(e) => setWebsiteFeedback({...websiteFeedback, rating: e.target.value})}
                  required
                >
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Good</option>
                  <option value="3">3 - Average</option>
                  <option value="2">2 - Poor</option>
                  <option value="1">1 - Very Poor</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Feedback Category:</label>
                <select 
                  value={websiteFeedback.category} 
                  onChange={(e) => setWebsiteFeedback({...websiteFeedback, category: e.target.value})}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Provider Interface">Provider Interface</option>
                  <option value="Complaint Management">Complaint Management</option>
                  <option value="Navigation">Navigation</option>
                  <option value="Performance">Performance</option>
                  <option value="Features">Features</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Suggestion">Suggestion</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Your Feedback:</label>
                <textarea 
                  value={websiteFeedback.feedback}
                  onChange={(e) => setWebsiteFeedback({...websiteFeedback, feedback: e.target.value})}
                  placeholder="Please share your thoughts about the website from a service provider perspective..."
                  rows="5"
                  required
                />
              </div>
              
              <button type="submit" className="btn-submit">Submit Feedback</button>
            </form>
          </div>
        );
      default:
        return (
          <div className="content-section">
            <h2>Dashboard Overview</h2>
            <div className="dashboard-cards">
              <div className="card" onClick={() => setActiveSection('requests')}>
                <h3>📋 Service Requests</h3>
                <p>View and manage service requests</p>
              </div>
              <div className="card" onClick={() => setActiveSection('services')}>
                <h3>🔧 My Services</h3>
                <p>Manage your service offerings</p>
              </div>
              <div className="card" onClick={() => setActiveSection('schedule')}>
                <h3>📅 Schedule</h3>
                <p>View your service schedule</p>
              </div>
              <div className="card" onClick={() => setActiveSection('earnings')}>
                <h3>💰 Earnings</h3>
                <p>Track your earnings and payments</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Service Provider Dashboard</h1>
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
            <li className={activeSection === 'requests' ? 'active' : ''} onClick={() => setActiveSection('requests')}>Complaints</li>
            <li className={activeSection === 'services' ? 'active' : ''} onClick={() => setActiveSection('services')}>My Services</li>
            <li className={activeSection === 'schedule' ? 'active' : ''} onClick={() => setActiveSection('schedule')}>Schedule</li>
            <li className={activeSection === 'earnings' ? 'active' : ''} onClick={() => setActiveSection('earnings')}>Earnings</li>
            <li className={activeSection === 'customer-feedback' ? 'active' : ''} onClick={() => setActiveSection('customer-feedback')}>Customer Feedback</li>
            <li className={activeSection === 'profile' ? 'active' : ''} onClick={() => setActiveSection('profile')}>Profile</li>
            <li className={activeSection === 'website-feedback' ? 'active' : ''} onClick={() => setActiveSection('website-feedback')}>💬 Website Feedback</li>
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

export default ServiceDashboard;