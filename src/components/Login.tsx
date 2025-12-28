import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

interface LoginResponse {
  success: boolean;
  userName: string;
  errorMessage: string | null;
}

interface CreateUserResponse {
  userId: number;
  userName: string;
  createDate: string;
  active: boolean;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Registration modal state
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerFullName, setRegisterFullName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');
  const [isRegisterLoading, setIsRegisterLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!username.trim()) {
      setError('Please enter your username');
      return;
    }
    
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }
    
    // Clear error if validation passes
    setError('');
    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userName: username.trim(),
          password: password,
        }),
      });

      const data: LoginResponse = await response.json();

      if (data.success) {
        // Login successful - fetch userId
        // Note: The login API should ideally return userId in the response
        // For now, we'll try to get it from a users endpoint or use a workaround
        try {
          // Try to get userId from users endpoint (if available)
          const usersResponse = await fetch(`http://localhost:8080/api/users?userName=${encodeURIComponent(data.userName)}`);
          if (usersResponse.ok) {
            const usersData = await usersResponse.json();
            // If it's an array, find the user
            const user = Array.isArray(usersData) 
              ? usersData.find((u: any) => u.userName === data.userName)
              : usersData;
            
            if (user && user.userId) {
              localStorage.setItem('userId', user.userId.toString());
              localStorage.setItem('userName', data.userName);
              navigate('/transactions');
              return;
            }
          }
        } catch (userIdError) {
          console.error('Error fetching userId:', userIdError);
        }
        
        // If we couldn't get userId, store userName and navigate
        // The Transactions page will handle the case where userId is missing
        // TODO: Update login API to return userId in the response for better UX
        localStorage.setItem('userName', data.userName);
        navigate('/transactions');
      } else {
        // Login failed - show error message from API
        setError(data.errorMessage || 'Login failed. Please try again.');
      }
    } catch (err) {
      // Network error or other issues
      console.error('Login error:', err);
      setError('Unable to connect to server. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!registerUsername.trim()) {
      setRegisterError('Please enter a username');
      return;
    }
    
    if (!registerPassword.trim()) {
      setRegisterError('Please enter a password');
      return;
    }
    
    if (!registerFullName.trim()) {
      setRegisterError('Please enter your full name');
      return;
    }
    
    if (!registerEmail.trim()) {
      setRegisterError('Please enter your email');
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerEmail.trim())) {
      setRegisterError('Please enter a valid email address');
      return;
    }
    
    // Clear errors
    setRegisterError('');
    setRegisterSuccess('');
    setIsRegisterLoading(true);
    
    try {
      const response = await fetch('http://localhost:8080/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userName: registerUsername.trim(),
          password: registerPassword,
          fullName: registerFullName.trim(),
          email: registerEmail.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CreateUserResponse = await response.json();

      // Registration successful - store user info
      localStorage.setItem('userId', data.userId.toString());
      localStorage.setItem('userName', data.userName);
      
      setRegisterSuccess(`Account created successfully! User ID: ${data.userId}`);
      setRegisterUsername('');
      setRegisterPassword('');
      setRegisterFullName('');
      setRegisterEmail('');
      
      // Close modal and redirect after 2 seconds
      setTimeout(() => {
        setShowRegisterModal(false);
        setRegisterSuccess('');
        navigate('/transactions');
      }, 2000);
    } catch (err) {
      // Network error or other issues
      console.error('Registration error:', err);
      setRegisterError('Unable to create account. Please try again.');
    } finally {
      setIsRegisterLoading(false);
    }
  };

  const closeModal = () => {
    setShowRegisterModal(false);
    setRegisterUsername('');
    setRegisterPassword('');
    setRegisterFullName('');
    setRegisterEmail('');
    setRegisterError('');
    setRegisterSuccess('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">Expense Tracker</h1>
          <p className="login-subtitle">Sign in to manage your finances</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username
            </label>
            <input
              type="text"
              id="username"
              className="form-input"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(''); // Clear error when user types
              }}
              autoComplete="username"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(''); // Clear error when user types
              }}
              autoComplete="current-password"
            />
          </div>
          
          <button 
            type="submit" 
            className="submit-button"
            disabled={isLoading}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
          
          <div className="register-link-container">
            <p className="register-text">
              Don't have an account?{' '}
              <button
                type="button"
                className="register-link"
                onClick={() => setShowRegisterModal(true)}
              >
                Create New User
              </button>
            </p>
          </div>
        </form>
      </div>

      {/* Registration Modal */}
      {showRegisterModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Account</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            
            <form onSubmit={handleRegisterSubmit} className="login-form">
              {registerError && <div className="error-message">{registerError}</div>}
              {registerSuccess && <div className="success-message">{registerSuccess}</div>}
              
              <div className="form-group">
                <label htmlFor="register-fullname" className="form-label">
                  Full Name
                </label>
                <input
                  type="text"
                  id="register-fullname"
                  className="form-input"
                  placeholder="Enter your full name"
                  value={registerFullName}
                  onChange={(e) => {
                    setRegisterFullName(e.target.value);
                    setRegisterError(''); // Clear error when user types
                  }}
                  autoComplete="name"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="register-email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  id="register-email"
                  className="form-input"
                  placeholder="Enter your email"
                  value={registerEmail}
                  onChange={(e) => {
                    setRegisterEmail(e.target.value);
                    setRegisterError(''); // Clear error when user types
                  }}
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="register-username" className="form-label">
                  Username
                </label>
                <input
                  type="text"
                  id="register-username"
                  className="form-input"
                  placeholder="Enter your username"
                  value={registerUsername}
                  onChange={(e) => {
                    setRegisterUsername(e.target.value);
                    setRegisterError(''); // Clear error when user types
                  }}
                  autoComplete="username"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="register-password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  id="register-password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={registerPassword}
                  onChange={(e) => {
                    setRegisterPassword(e.target.value);
                    setRegisterError(''); // Clear error when user types
                  }}
                  autoComplete="new-password"
                />
              </div>
              
              
              
              <button 
                type="submit" 
                className="submit-button"
                disabled={isRegisterLoading}
              >
                {isRegisterLoading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;

