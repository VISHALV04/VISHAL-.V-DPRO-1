import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ServiceProviderApplication = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    educationLevel: '',
    phone: '',
    address: '',
    experience: '',
    serviceCategory: '',
    availability: '',
    hourlyRate: '',
    description: ''
  });
  const [mcqQuestions, setMcqQuestions] = useState([]);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [certificates, setCertificates] = useState([]);
  const [experiencePhotos, setExperiencePhotos] = useState([]);
  const [license, setLicense] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  
  const serviceCategories = [
    'Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Painting', 
    'Gardening', 'AC Repair', 'Appliance Repair', 'Home Security', 'Other'
  ];

  useEffect(() => {
    if (!user || user.role !== 'service_provider') {
      navigate('/');
    }
  }, [user, navigate]);

  const fetchMCQQuestions = async () => {
    // Dummy MCQ since we don't have a backend route for this yet, or just skip it
    setMcqQuestions([
      { _id: '1', question: 'How do you handle a difficult customer?', options: ['Argue back', 'Listen and resolve', 'Ignore', 'Walk away'] },
      { _id: '2', question: 'What is the most important safety rule?', options: ['Speed', 'Cost', 'Personal Protective Equipment', 'Look good'] }
    ]);
  };

  const handleEducationSelect = async (level) => {
    const updatedFormData = {...formData, educationLevel: level};
    setFormData(updatedFormData);
    if (level === 'educated') {
      await fetchMCQQuestions();
      setStep(2); // MCQ step
    } else {
      setStep(3); // Skip MCQ, go to application form
    }
  };
  
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleMCQAnswer = (questionId, answer) => {
    setMcqAnswers({
      ...mcqAnswers,
      [questionId]: answer
    });
  };

  const handleFileUpload = (e, type) => {
    const files = Array.from(e.target.files);
    if (type === 'certificates') {
      setCertificates(files);
    } else if (type === 'license') {
      setLicense(files[0]);
    } else if (type === 'experiencePhoto') {
      setExperiencePhotos(files);
    }
  };

  const submitApplication = async () => {
    setLoading(true);
    setError('');

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      // Use FormData so we can send real files to Cloudinary
      const formDataPayload = new FormData();
      formDataPayload.append('educationLevel', formData.educationLevel);
      formDataPayload.append('phone', formData.phone);
      formDataPayload.append('address', formData.address);
      formDataPayload.append('experience', formData.experience);
      formDataPayload.append('serviceCategory', formData.serviceCategory);
      formDataPayload.append('availability', formData.availability);
      formDataPayload.append('hourlyRate', formData.hourlyRate);
      formDataPayload.append('description', formData.description);
      formDataPayload.append('mcqAnswers', JSON.stringify(mcqAnswers));

      // Attach files
      certificates.forEach(file => formDataPayload.append('certificates', file));
      experiencePhotos.forEach(file => formDataPayload.append('experiencePhoto', file));
      if (license) formDataPayload.append('license', license);

      const response = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: {
          // Do NOT set Content-Type — browser sets it automatically with boundary for FormData
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataPayload
      });

      if (response.ok) {
        alert('Application submitted successfully! Waiting for admin approval.');
        navigate('/application-status');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Service Provider Application</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        
        <div className="dashboard-content">
          <div className="content-section">
            <div className="card" style={{maxWidth: '600px', margin: '2rem auto'}}>
              <h2 style={{textAlign: 'center', marginBottom: '2rem'}}>Join Our Service Provider Network</h2>
              <p style={{textAlign: 'center', color: '#666', marginBottom: '3rem', fontSize: '1.1rem'}}>
                Complete your application to start providing professional home services to customers in your area.
              </p>
              
              <div style={{textAlign: 'center'}}>
                <h3 style={{marginBottom: '2rem', color: '#333'}}>What is your education level?</h3>
                <div style={{display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap'}}>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleEducationSelect('educated')}
                    style={{minWidth: '200px', padding: '20px 30px'}}
                  >
                    📚 Educated
                    <br />
                    <small style={{fontSize: '0.8rem', opacity: '0.9'}}>Complete skills assessment</small>
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => handleEducationSelect('uneducated')}
                    style={{minWidth: '200px', padding: '20px 30px'}}
                  >
                    🛠️ Skilled Worker
                    <br />
                    <small style={{fontSize: '0.8rem', opacity: '0.9'}}>Experience-based application</small>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2 && formData.educationLevel === 'educated') {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Skills Assessment</h1>
          <div className="user-info">
            <span>Step 2 of 4</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        
        <div className="dashboard-content">
          <div className="content-section">
            <div className="card" style={{maxWidth: '800px', margin: '2rem auto'}}>
              <h2 style={{textAlign: 'center', marginBottom: '1rem'}}>📝 Knowledge Assessment</h2>
              <p style={{textAlign: 'center', color: '#666', marginBottom: '2rem'}}>
                Please answer the following questions to demonstrate your technical knowledge.
              </p>
              
              {error && <div className="error-message">{error}</div>}
              
              <div style={{marginBottom: '2rem'}}>
                {mcqQuestions.map((question, index) => (
                  <div key={question._id} style={{
                    background: '#f8f9fa', 
                    padding: '1.5rem', 
                    borderRadius: '10px', 
                    marginBottom: '1.5rem',
                    border: '1px solid #e9ecef'
                  }}>
                    <h4 style={{color: '#333', marginBottom: '1rem'}}>
                      {index + 1}. {question.question}
                    </h4>
                    <div style={{display: 'grid', gap: '0.8rem'}}>
                      {question.options.map((option, optIndex) => (
                        <label key={optIndex} style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.8rem',
                          background: mcqAnswers[question._id] === option ? '#e3f2fd' : 'white',
                          border: `2px solid ${mcqAnswers[question._id] === option ? '#2196f3' : '#ddd'}`,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}>
                          <input
                            type="radio"
                            name={`question-${question._id}`}
                            value={option}
                            onChange={(e) => handleMCQAnswer(question._id, e.target.value)}
                            checked={mcqAnswers[question._id] === option}
                            style={{marginRight: '0.8rem'}}
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => setStep(3)}
                disabled={Object.keys(mcqAnswers).length !== mcqQuestions.length}
                className="btn btn-primary"
                style={{width: '100%', padding: '15px'}}
              >
                Continue to Application Form →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Application Form</h1>
          <div className="user-info">
            <span>Step 2 of 3</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        
        <div className="dashboard-content">
          <div className="content-section">
            <div className="card" style={{maxWidth: '800px', margin: '2rem auto'}}>
              <h2 style={{textAlign: 'center', marginBottom: '2rem'}}>📋 Professional Information</h2>
              
              {error && <div className="error-message">{error}</div>}
              
              <div style={{display: 'grid', gap: '1.5rem'}}>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Complete Address *</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Street, City, State, ZIP Code"
                    required
                  />
                </div>
                
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                  <div className="form-group">
                    <label>Years of Experience *</label>
                    <select
                      name="experience"
                      value={formData.experience}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Experience</option>
                      <option value="0-1">0-1 years</option>
                      <option value="2-5">2-5 years</option>
                      <option value="6-10">6-10 years</option>
                      <option value="10+">10+ years</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Service Category *</label>
                    <select
                      name="serviceCategory"
                      value={formData.serviceCategory}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Category</option>
                      {serviceCategories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                  <div className="form-group">
                    <label>Availability *</label>
                    <select
                      name="availability"
                      value={formData.availability}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Availability</option>
                      <option value="weekdays">Weekdays Only</option>
                      <option value="weekends">Weekends Only</option>
                      <option value="flexible">Flexible Schedule</option>
                      <option value="24/7">24/7 Available</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Hourly Rate (USD) *</label>
                    <input
                      type="number"
                      name="hourlyRate"
                      value={formData.hourlyRate}
                      onChange={handleInputChange}
                      placeholder="25"
                      min="10"
                      max="200"
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Service Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your services, specialties, and what makes you unique..."
                    rows="4"
                    style={{resize: 'vertical', minHeight: '100px'}}
                    required
                  />
                </div>
              </div>
              
              <button 
                onClick={() => setStep(4)}
                disabled={!formData.phone || !formData.address || !formData.experience || !formData.serviceCategory || !formData.availability || !formData.hourlyRate || !formData.description}
                className="btn btn-primary"
                style={{width: '100%', padding: '15px', marginTop: '2rem'}}
              >
                Continue to Documents →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (step === 4) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <h1>Document Upload</h1>
          <div className="user-info">
            <span>Final Step</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </header>
        
        <div className="dashboard-content">
          <div className="content-section">
            <div className="card" style={{maxWidth: '800px', margin: '2rem auto'}}>
              <h2 style={{textAlign: 'center', marginBottom: '2rem'}}>📄 Required Documents</h2>
              
              {error && <div className="error-message">{error}</div>}
              
              <div style={{display: 'grid', gap: '2rem'}}>
                <div style={{
                  background: '#f8f9fa',
                  padding: '2rem',
                  borderRadius: '10px',
                  border: '2px dashed #dee2e6'
                }}>
                  <h4 style={{color: '#dc3545', marginBottom: '1rem'}}>📋 Certificates (Optional)</h4>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => handleFileUpload(e, 'certificates')}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      border: '2px solid #dee2e6',
                      borderRadius: '8px',
                      background: 'white'
                    }}
                    required
                  />
                  <p style={{color: '#666', fontSize: '0.9rem', margin: '0.5rem 0 0 0'}}>
                    Upload certificates, diplomas, training documents, or work samples
                  </p>
                  {certificates.length > 0 && (
                    <div style={{marginTop: '1rem'}}>
                      <strong>Selected Files:</strong>
                      {certificates.map((file, index) => (
                        <div key={index} style={{
                          background: '#e8f5e8',
                          padding: '0.5rem 0.75rem',
                          margin: '0.5rem 0',
                          borderRadius: '5px',
                          fontSize: '0.9rem',
                          color: '#1a5c1a',
                          border: '1px solid #c3e6cb',
                          fontWeight: '500'
                        }}>
                          ✓ {file.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Experience Photos */}
                <div style={{
                  background: '#f8f9fa',
                  padding: '2rem',
                  borderRadius: '10px',
                  border: '2px dashed #dee2e6'
                }}>
                  <h4 style={{color: '#007bff', marginBottom: '1rem'}}>📸 Experience Photos (Optional)</h4>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'experiencePhoto')}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      border: '2px solid #dee2e6',
                      borderRadius: '8px',
                      background: 'white'
                    }}
                  />
                  <p style={{color: '#666', fontSize: '0.9rem', margin: '0.5rem 0 0 0'}}>
                    Upload photos of your past work or experience
                  </p>
                  {experiencePhotos.length > 0 && (
                    <div style={{marginTop: '1rem'}}>
                      <strong>Selected Files:</strong>
                      {experiencePhotos.map((file, index) => (
                        <div key={index} style={{
                          background: '#e3f2fd',
                          padding: '0.5rem 0.75rem',
                          margin: '0.5rem 0',
                          borderRadius: '5px',
                          fontSize: '0.9rem',
                          color: '#0d47a1',
                          border: '1px solid #90caf9',
                          fontWeight: '500'
                        }}>
                          📸 {file.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div style={{
                  background: '#f8f9fa',
                  padding: '2rem',
                  borderRadius: '10px',
                  border: '2px dashed #dee2e6'
                }}>
                  <h4 style={{color: '#28a745', marginBottom: '1rem'}}>🏆 Professional License (Optional)</h4>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => handleFileUpload(e, 'license')}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      border: '2px solid #dee2e6',
                      borderRadius: '8px',
                      background: 'white'
                    }}
                  />
                  <p style={{color: '#666', fontSize: '0.9rem', margin: '0.5rem 0 0 0'}}>
                    Upload professional license, business permit, or insurance documents
                  </p>
                  {license && (
                    <div style={{
                      background: '#d4edda',
                      padding: '0.5rem 0.75rem',
                      margin: '1rem 0 0 0',
                      borderRadius: '5px',
                      fontSize: '0.9rem',
                      color: '#155724',
                      border: '1px solid #c3e6cb',
                      fontWeight: '500'
                    }}>
                      ✓ {license.name}
                    </div>
                  )}
                </div>
              </div>
              
              <div style={{
                background: '#fff3cd',
                padding: '1.5rem',
                borderRadius: '8px',
                margin: '2rem 0',
                border: '1px solid #ffeaa7'
              }}>
                <h4 style={{color: '#856404', margin: '0 0 0.5rem 0'}}>📋 Application Review Process</h4>
                <p style={{color: '#856404', margin: 0, fontSize: '0.9rem'}}>
                  After submission, our admin team will review your application within 2-3 business days. 
                  You'll receive an email notification once your application is approved or if additional information is needed.
                </p>
              </div>
              
              <div style={{display: 'flex', gap: '1rem'}}>
                <button 
                  onClick={() => setStep(3)}
                  className="btn btn-secondary"
                  style={{
                    flex: '0 0 auto',
                    padding: '20px 30px',
                    fontSize: '1.1rem'
                  }}
                >
                  ← Back to Form
                </button>
                
                <button 
                  onClick={submitApplication}
                  disabled={loading}
                  className="btn btn-primary"
                  style={{
                    flex: '1', 
                    padding: '20px',
                    fontSize: '1.1rem',
                    fontWeight: 'bold'
                  }}
                >
                  {loading ? '⏳ Submitting Application...' : '🚀 Submit Application'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-content">
        <div className="content-section">
          <div className="loading">Processing your application...</div>
        </div>
      </div>
    </div>
  );
};

export default ServiceProviderApplication;