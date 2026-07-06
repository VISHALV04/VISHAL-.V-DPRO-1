import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './UserDashboard.css';
import '../components/dashboard.css';
import '../components/shared.css';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  
  // Real data for services (complaints from backend)
  const [services, setServices] = useState([]);
  useEffect(() => {
    if (user) {
      fetchMyRequests();
    }
  }, [user]);

  const fetchMyRequests = async () => {
    try {
      const response = await fetch(`${API_URL}/interactions/complaint`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        // The backend returns complaints, we display them as services
        setServices(data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const [newService, setNewService] = useState({
    name: '',
    userAddress: '',
    serviceType: '',
    title: '',
    description: '',
    location: '',
    image: null,
    latitude: null,
    longitude: null,
    fetchedAddress: ''
  });

  const [fetchingLocation, setFetchingLocation] = useState(false);

  const [websiteFeedback, setWebsiteFeedback] = useState({
    rating: 5,
    category: '',
    feedback: ''
  });

  const handleFetchLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
          .then(response => response.json())
          .then(data => {
            const address = data.display_name || `Lat: ${latitude.toFixed(6)}, Lon: ${longitude.toFixed(6)}`;
            setNewService({
              ...newService,
              latitude,
              longitude,
              fetchedAddress: address,
              userAddress: address
            });
            setFetchingLocation(false);
            alert('Location fetched successfully!');
          })
          .catch(() => {
            const coords = `Lat: ${latitude.toFixed(6)}, Lon: ${longitude.toFixed(6)}`;
            setNewService({
              ...newService,
              latitude,
              longitude,
              fetchedAddress: coords,
              userAddress: coords
            });
            setFetchingLocation(false);
            alert('Location coordinates fetched!');
          });
      },
      (error) => {
        setFetchingLocation(false);
        alert('Unable to fetch location. Please enter manually.');
        console.error('Geolocation error:', error);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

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
      alert('Error uploading profile photo');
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

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
         type: 'service',
         serviceType: newService.serviceType,
         title: newService.title,
         description: newService.description,
         location: newService.location,
         userAddress: newService.userAddress,
         latitude: newService.latitude,
         longitude: newService.longitude
      };

      const response = await fetch(`${API_URL}/interactions/complaint`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        setNewService({ name: '', userAddress: '', serviceType: '', title: '', description: '', location: '', image: null, latitude: null, longitude: null, fetchedAddress: '' });
        alert('Service request registered successfully. Waiting for service provider.');
        fetchMyRequests();
      } else {
        const errorData = await response.json();
        alert(`Failed: ${errorData.message}`);
      }
    } catch (error) {
       console.error(error);
       alert('Error submitting request');
    }
  };

  const handleWebsiteFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        type: 'website',
        rating: websiteFeedback.rating,
        comment: websiteFeedback.feedback + ` (Category: ${websiteFeedback.category})`
      };

      const response = await fetch(`${API_URL}/interactions/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setWebsiteFeedback({ rating: 5, category: '', feedback: '' });
        alert('Thank you for your feedback! It has been submitted successfully.');
      } else {
         const errorData = await response.json();
         alert(`Failed: ${errorData.message}`);
      }
    } catch (error) {
       console.error(error);
       alert('Error submitting feedback');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'Pending': '🟡 Pending',
      'Accepted': '🔵 Accepted', 
      'In Progress': '🛠️ In Progress',
      'Resolved': '✅ Resolved'
    };
    return badges[status] || status;
  };

  const getStatusCounts = () => {
    return {
      active: services.filter(c => c.status !== 'Resolved').length,
      inProgress: services.filter(c => c.status === 'In Progress').length,
      resolved: services.filter(c => c.status === 'Resolved').length,
      avgTime: '2.5 days'
    };
  };

  const renderContent = () => {
    const statusCounts = getStatusCounts();

    switch(activeSection) {
      case 'raise-service':
        return (
          <div className="content-section">
            <h2>Request Service</h2>
            <form onSubmit={handleServiceSubmit} className="service-form">
              <div className="form-group">
                <label>Name:</label>
                <input 
                  type="text"
                  value={newService.name}
                  onChange={(e) => setNewService({...newService, name: e.target.value})}
                  placeholder="Your full name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Address:</label>
                <textarea 
                  value={newService.userAddress}
                  onChange={(e) => setNewService({...newService, userAddress: e.target.value})}
                  placeholder="Your complete address (Home/Office/Shop...)"
                  rows="4"
                  required
                />
                {newService.latitude && newService.longitude && (
                  <small style={{color: '#28a745', display: 'block', marginTop: '0.5rem'}}>
                    ✓ Location captured: {newService.latitude.toFixed(6)}, {newService.longitude.toFixed(6)}
                  </small>
                )}
              </div>
              
              <div className="form-group">
                <label>Service Type:</label>
                <select 
                  value={newService.serviceType} 
                  onChange={(e) => setNewService({...newService, serviceType: e.target.value})}
                  required
                >
                  <option value="">Select Service Type</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Plumber">Plumber</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="AC Repair">AC Repair</option>
                  <option value="Carpenter">Carpenter</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Problem Title:</label>
                <input 
                  type="text"
                  value={newService.title}
                  onChange={(e) => setNewService({...newService, title: e.target.value})}
                  placeholder="e.g., Fan not working, Water leakage in bathroom"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Description:</label>
                <textarea 
                  value={newService.description}
                  onChange={(e) => setNewService({...newService, description: e.target.value})}
                  placeholder="Describe the issue in detail..."
                  rows="5"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Location (optional):</label>
                <select 
                  value={newService.location} 
                  onChange={(e) => setNewService({...newService, location: e.target.value})}
                >
                  <option value="">Select Location</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Bedroom">Bedroom</option>
                  <option value="Bathroom">Bathroom</option>
                  <option value="Living Room">Living Room</option>
                  <option value="Balcony">Balcony</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Upload Image (optional):</label>
                <input 
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewService({...newService, image: e.target.files[0]})}
                />
                <small>Proof of defect</small>
              </div>
              
              <div className="form-actions">
                <button 
                  type="button"
                  onClick={handleFetchLocation}
                  disabled={fetchingLocation}
                  className="btn-fetch-location"
                >
                  {fetchingLocation ? 'Fetching Location...' : 'Fetch My Location'}
                </button>
                
                <button 
                  type="button"
                  onClick={() => {
                    const mapUrl = `https://www.google.com/maps/@?api=1&map_action=map&center=12.9716,77.5946&zoom=15`;
                    const newWindow = window.open(mapUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
                    
                    // Instructions for the user
                    setTimeout(() => {
                      const instructions = `
INSTRUCTIONS FOR MAP SELECTION:

1. A Google Maps window has opened
2. Navigate to your desired location
3. Right-click on the exact spot you want
4. Select "What's here?" from the menu
5. Copy the coordinates that appear
6. Come back to this form and paste them in the address field

Alternatively:
- Click on any location to see its address
- Copy the address and paste it in the form

Note: You can also manually type the address if you know it.`;
                      alert(instructions);
                    }, 1000);
                  }}
                  className="btn-map-select"
                >
                  Select Location on Map
                </button>
                
                <button type="submit" className="btn-submit">
                  Submit Service Request
                </button>
              </div>
            </form>
          </div>
        );

      case 'my-services':
        return (
          <div className="content-section">
            <h2>My Service Requests</h2>
            <div className="services-list">
              {services.map(service => (
                <div key={service._id} className="service-item">
                  <div className="service-info">
                    <h4>#{service._id.substring(service._id.length - 6)} - {service.title}</h4>
                    <p><strong>Service:</strong> {service.serviceType}</p>
                    <p><strong>Date:</strong> {new Date(service.createdAt).toLocaleDateString()}</p>
                    <p><strong>Location:</strong> {service.location || 'Not specified'}</p>
                    <span className={`status ${service.status.toLowerCase().replace(' ', '-')}`}>
                      {getStatusBadge(service.status.charAt(0).toUpperCase() + service.status.slice(1))}
                    </span>
                  </div>
                  <div className="service-actions">
                    <button className="btn-view">View Details</button>
                    {service.status === 'Pending' && (
                      <button className="btn-cancel">Cancel</button>
                    )}
                    {service.status === 'resolved' && (
                      <>
                        <div className="service-rating">
                          <span className="rating-label">Rate this service:</span>
                          <div className="star-rating">
                            {[1, 2, 3, 4, 5].map(star => (
                              <span
                                key={star}
                                className={`star interactive ${star <= (service.userFeedback?.rating || 0) ? 'filled' : ''}`}
                                onClick={async () => {
                                  if (!service.userFeedback) {
                                    const rating = star;
                                    try {
                                      const response = await fetch(`${API_URL}/interactions/feedback`, {
                                        method: 'POST',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          Authorization: `Bearer ${localStorage.getItem('token')}`
                                        },
                                        body: JSON.stringify({
                                          type: 'service',
                                          serviceId: service._id,
                                          rating: rating,
                                          comment: `Rated ${rating} stars`
                                        })
                                      });
                                      
                                      if (response.ok) {
                                          fetchMyRequests();
                                          alert(`Thank you for rating this service ${rating} stars!`);
                                      }
                                    } catch (err) {
                                       console.error(err);
                                    }
                                  }
                                }}
                              >
                                ⭐
                              </span>
                            ))}
                          </div>
                          {service.userFeedback && (
                            <span className="rating-text">You rated: {service.userFeedback.rating}/5 stars</span>
                          )}
                        </div>
                        <button className="btn-followup">Request Follow-up</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'website-feedback':
        return (
          <div className="content-section">
            <h2>Give Feedback About Website</h2>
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
                  <option value="User Interface">User Interface</option>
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
                  placeholder="Please share your thoughts about the website..."
                  rows="5"
                  required
                />
              </div>
              
              <button type="submit" className="btn-submit">Submit Feedback</button>
            </form>
          </div>
        );

      case 'profile':
        return (
          <div className="content-section">
            <h2>User Profile</h2>
            <div className="profile-card">
              <div className="profile-header">
                <h3>{user?.name || 'User'}</h3>
                <div className="verification-status">
                  <span className="verified-badge">
                    ✓ Verified Customer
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
                    <label className="btn-upload" htmlFor="user-profile-upload">
                      📷 {profileImage ? 'Change Photo' : 'Upload Photo'}
                    </label>
                    <input 
                      id="user-profile-upload" 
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
                  <span>{user?.name || 'User'}</span>
                </div>
                
                <div className="profile-item">
                  <label>Role:</label>
                  <span>Customer</span>
                </div>
                
                <div className="profile-item">
                  <label>Email:</label>
                  <span>user@homeassist.com</span>
                </div>
                
                <div className="profile-item">
                  <label>Phone:</label>
                  <span>+91 98765 43210</span>
                </div>
                
                <div className="profile-item">
                  <label>Address:</label>
                  <span>123 Main Street, Bangalore</span>
                </div>
                
                <div className="profile-item">
                  <label>Member Since:</label>
                  <span>January 2024</span>
                </div>
                
                <div className="profile-item">
                  <label>Total Services:</label>
                  <span>{services.length} requests</span>
                </div>
                
                <div className="profile-item">
                  <label>Account Status:</label>
                  <span>Active</span>
                </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="content-section">
            <div className="welcome-section">
              <h2>🧾 Welcome Section</h2>
              <h1>Welcome, {user?.name || 'John'}</h1>
              <p>Your home issues, tracked and resolved easily.</p>
            </div>

            <div className="status-cards-section">
              <h2>📊 Quick Status Cards</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>⚠️ Active Services</h3>
                  <div className="stat-number">{statusCounts.active}</div>
                  <p>Service requests not yet resolved</p>
                </div>
                <div className="stat-card">
                  <h3>⏳ In Progress</h3>
                  <div className="stat-number">{statusCounts.inProgress}</div>
                  <p>Accepted & being worked on</p>
                </div>
                <div className="stat-card">
                  <h3>✅ Resolved</h3>
                  <div className="stat-number">{statusCounts.resolved}</div>
                  <p>Successfully fixed issues</p>
                </div>
                <div className="stat-card">
                  <h3>🕒 Avg Resolution Time</h3>
                  <div className="stat-number">{statusCounts.avgTime}</div>
                  <p>Trust indicator</p>
                </div>
              </div>
            </div>

            <div className="main-actions">
              <div className="dashboard-cards">
                <div className="card" onClick={() => setActiveSection('raise-service')}>
                  <h3>📝 Request Service</h3>
                  <p>Submit a new service request</p>
                </div>
                <div className="card" onClick={() => setActiveSection('my-services')}>
                  <h3>📋 My Service Requests</h3>
                  <p>View and manage your service requests</p>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>User Dashboard</h1>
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
          </div>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>
      
      <div className="dashboard-layout">
        <nav className="sidebar">
          <ul>
            <li className={activeSection === 'overview' ? 'active' : ''} onClick={() => setActiveSection('overview')}>
              Home
            </li>
            <li className={activeSection === 'raise-service' ? 'active' : ''} onClick={() => setActiveSection('raise-service')}>
              Request Service
            </li>
            <li className={activeSection === 'my-services' ? 'active' : ''} onClick={() => setActiveSection('my-services')}>
              My Service Requests
            </li>
            <li className={activeSection === 'website-feedback' ? 'active' : ''} onClick={() => setActiveSection('website-feedback')}>
              Website Feedback
            </li>
            <li className={activeSection === 'profile' ? 'active' : ''} onClick={() => setActiveSection('profile')}>
              Profile
            </li>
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

export default UserDashboard;