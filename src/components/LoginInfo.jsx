const LoginInfo = () => {
  return (
    <div className="login-info">
      <h3>Demo Login Credentials</h3>
      <div className="credentials-grid">
        <div className="credential-card">
          <h4>👑 Admin</h4>
          <p>Username: <strong>admin</strong></p>
          <p>Password: <strong>123456</strong></p>
        </div>
        <div className="credential-card">
          <h4>👤 User</h4>
          <p>Username: <strong>user</strong></p>
          <p>Password: <strong>123456</strong></p>
        </div>
        <div className="credential-card">
          <h4>🔧 Service Provider</h4>
          <p>Username: <strong>provider</strong></p>
          <p>Password: <strong>123456</strong></p>
        </div>
      </div>
    </div>
  );
};

export default LoginInfo;