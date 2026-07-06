import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import ServiceDashboard from './pages/ServiceDashboard';
import ServiceProviderApplication from './components/ServiceProviderApplication';
import ApplicationStatus from './components/ApplicationStatus';
import AdminApplications from './components/AdminApplications';
import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login/:userType" element={<Login />} />
            <Route path="/register/:userType" element={<Register />} />
            
            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/user-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <UserDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/service-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['service_provider']} requiresApproval={true}>
                  <ServiceDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/service-provider-application" 
              element={
                <ProtectedRoute allowedRoles={['service_provider']}>
                  <ServiceProviderApplication />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/application-status" 
              element={
                <ProtectedRoute allowedRoles={['service_provider']}>
                  <ApplicationStatus />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/admin/applications" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminApplications />
                </ProtectedRoute>
              } 
            />
            
            <Route path="/unauthorized" element={<div>Unauthorized Access</div>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
