import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import './Home.css';
import '../components/shared.css';

const Home = () => {
  const { user } = useAuth();
  const [showRoleSelection, setShowRoleSelection] = useState(false);

  if (user) {
    return (
      <div className="home">
        <div className="welcome-back-section">
          <h2>Welcome back, {user.name}! 👋</h2>
          <Link 
            to={
              user.role === 'admin' ? '/admin-dashboard' :
              user.role === 'user' ? '/user-dashboard' :
              user.role === 'service_provider' ? (
                user.applicationStatus === 'approved' ? '/service-dashboard' :
                (user.applicationStatus === 'pending' || user.applicationStatus === 'rejected') ? '/application-status' :
                '/service-provider-application'
              ) : '/'
            }
            className="dashboard-link"
          >
            Go to Dashboard →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="brand-logo">
            <span className="logo-icon">🏠</span>
            <h1 className="brand-name">HomeAssist</h1>
          </div>
          <p className="hero-tagline">Your Trusted Home Service Management Platform</p>
          <p className="hero-description">
            Connect with verified professionals for all your home service needs.
            From plumbing to electrical work, we've got you covered.
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <h2 className="section-title">Why Choose HomeAssist?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">✅</div>
            <h3>Verified Professionals</h3>
            <p>All service providers are thoroughly vetted and certified</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Quick Response</h3>
            <p>Get matched with available professionals in minutes</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Transparent Pricing</h3>
            <p>No hidden fees, clear pricing before you book</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>Secure & Safe</h3>
            <p>Your safety and satisfaction are our top priorities</p>
          </div>
        </div>
        
        <div style={{textAlign: 'center', marginTop: '4rem'}}>
          <button 
            className="cta-button"
            onClick={() => setShowRoleSelection(true)}
            style={{display: 'inline-block'}}
          >
            Get Started
          </button>
        </div>
      </div>

      {/* Services Section */}
      <div className="services-showcase">
        <h2 className="section-title">Our Services</h2>
        <div className="services-grid-home">
          <div className="service-badge">🔌 Electrician</div>
          <div className="service-badge">🚰 Plumber</div>
          <div className="service-badge">🧹 Cleaning</div>
          <div className="service-badge">❄️ AC Repair</div>
          <div className="service-badge">🪚 Carpenter</div>
          <div className="service-badge">🎨 Painting</div>
        </div>
      </div>

      {/* Role Selection Modal */}
      {showRoleSelection && (
        <div className="modal-overlay" onClick={() => setShowRoleSelection(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowRoleSelection(false)}>×</button>
            <h2 className="modal-title">Welcome to HomeAssist</h2>
            <p className="modal-subtitle">Choose your role to get started</p>
            
            <div className="role-selection-cards">
              <div className="role-selection-card">
                <div className="role-card-icon">👤</div>
                <h3>User</h3>
                <p>Book and manage home services</p>
                <div className="auth-buttons">
                  <Link to="/login/user" className="btn btn-primary">Login</Link>
                  <Link to="/register/user" className="btn btn-secondary">Register</Link>
                </div>
              </div>
              
              <div className="role-selection-card">
                <div className="role-card-icon">🔧</div>
                <h3>Service Provider</h3>
                <p>Offer your professional services</p>
                <div className="auth-buttons">
                  <Link to="/login/provider" className="btn btn-primary">Login</Link>
                  <Link to="/register/provider" className="btn btn-secondary">Register</Link>
                </div>
              </div>
              
              <div className="role-selection-card">
                <div className="role-card-icon">👑</div>
                <h3>Admin</h3>
                <p>Manage platform operations</p>
                <div className="auth-buttons">
                  <Link to="/login/admin" className="btn btn-primary">Login</Link>
                  <Link to="/register/admin" className="btn btn-secondary">Register</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="landing-footer">
        <p>© 2024 HomeAssist. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;