import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import './Login.css';
import './shared.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { userType } = useParams();
  
  const from = location.state?.from?.pathname || null;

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
      const roleMap = {
        'admin': 'admin',
        'user': 'user', 
        'provider': 'service_provider'
      };
      const role = roleMap[userType] || 'user';
      
      const response = await login(formData.email, formData.password, role);
      
      // Handle service provider application flow
      if (response.user.role === 'service_provider') {
        const appStatus = response.user.applicationStatus;
        if (!appStatus || appStatus === 'none') {
          navigate('/service-provider-application', { replace: true });
        } else if (appStatus === 'pending' || appStatus === 'rejected') {
          navigate('/application-status', { replace: true });
        } else if (appStatus === 'approved') {
          navigate('/service-dashboard', { replace: true });
        } else {
          navigate('/service-provider-application', { replace: true });
        }
        return;
      }
      
      // Redirect to previous page or default dashboard
      if (from) {
        navigate(from, { replace: true });
      } else {
        switch (response.user.role) {
          case 'admin':
            navigate('/admin-dashboard', { replace: true });
            break;
          case 'user':
            navigate('/user-dashboard', { replace: true });
            break;
          case 'service_provider':
            navigate('/service-dashboard', { replace: true });
            break;
          default:
            navigate('/', { replace: true });
        }
      }
    } catch (error) {
      setError(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>{userType === 'admin' ? 'Admin' : userType === 'provider' ? 'Service Provider' : 'User'} Login</h2>
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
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
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#f8f9fa',
          borderRadius: '8px',
          fontSize: '0.9rem'
        }}>
          <strong>Demo Credentials:</strong>
          <br />Email: {userType === 'admin' ? 'admin@example.com' : userType === 'provider' ? 'provider@example.com' : 'user@example.com'}
          <br />Password: 123456
        </div>
        
        <p style={{textAlign: 'center', marginTop: '1.5rem', color: 'var(--col-text-2)'}}>
          Don't have an account? 
          <Link 
            to={`/register/${userType}`} 
            style={{
              color: 'var(--col-primary)', 
              textDecoration: 'none', 
              fontWeight: '600',
              marginLeft: '0.5rem'
            }}
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;