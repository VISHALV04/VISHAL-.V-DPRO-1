import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams, Link } from 'react-router-dom';
import './Register.css';
import './shared.css';

const Register = () => {
  const { userType } = useParams();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: userType === 'admin' ? 'admin' : userType === 'provider' ? 'service_provider' : 'user'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await register(formData);
      
      if (userType === 'provider') {
        // For service providers, show message and redirect to login
        alert('Registration successful! Please login to complete your application.');
        navigate(`/login/${userType}`);
      } else {
        // For other users, show success message and redirect to login
        alert(response.message || 'Signed in successfully! Please login to continue.');
        navigate(`/login/${userType}`);
      }
    } catch (error) {
      setError(error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-form">
        <h2>{userType === 'admin' ? 'Admin' : userType === 'provider' ? 'Service Provider' : 'User'} Registration</h2>
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Password:</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          
          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        
        <p style={{textAlign: 'center', marginTop: '1.5rem', color: 'var(--col-text-2)'}}>
          Already have an account? 
          <Link 
            to={`/login/${userType}`} 
            style={{
              color: 'var(--col-primary)', 
              textDecoration: 'none', 
              fontWeight: '600',
              marginLeft: '0.5rem'
            }}
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;