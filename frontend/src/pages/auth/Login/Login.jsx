import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { checkEmailTypo } from '../../../utils/avatar.js';
import { saveVerifiedUser, verifyLocalCredentials } from '../../../utils/localAuth.js';
import styles from './Login.module.css';
import loginShowcaseImg from '../../../assets/images/login-showcase.png';

export const Login = () => {
  const navigate = useNavigate();
  const { login, setUser, isAuthenticated, user } = useAuth();

  // Strict Post-Auth App Portal Routing:
  // Redirect to zone picker ONLY if genuinely authenticated
  if (isAuthenticated && user) {
    return <Navigate to="/select-zone" replace />;
  }

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/select-zone', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    emailOrUsername: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [buttonText, setButtonText] = useState('Login');
  const [errorMsg, setErrorMsg] = useState('');
  const [notRegistered, setNotRegistered] = useState(false);

  // Check if a remembered email exists on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem('sparkomind_remembered_email');
    if (savedEmail) {
      setFormData((prev) => ({
        ...prev,
        email: savedEmail,
        emailOrUsername: savedEmail,
        rememberMe: true
      }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setRememberMe(checked);
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        ...(name === 'email' ? { emailOrUsername: value } : {}),
        ...(name === 'emailOrUsername' ? { email: value } : {})
      }));
    }
    if (errorMsg) setErrorMsg('');
    if (notRegistered) setNotRegistered(false);
  };

  const handleInputFocus = () => {
    if (errorMsg) setErrorMsg('');
    if (notRegistered) setNotRegistered(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const identity = (formData.email || formData.emailOrUsername || '').trim();
    if (!identity || !formData.password) {
      setErrorMsg('Please enter your email/username and password.');
      setNotRegistered(false);
      return;
    }

    if (identity.includes('@')) {
      const typoAlert = checkEmailTypo(identity);
      if (typoAlert) {
        setErrorMsg(typoAlert);
        setNotRegistered(false);
        return;
      }
    }

    setIsLoading(true);
    setButtonText('Logging In...');
    setErrorMsg('');
    setNotRegistered(false);

    const persistSession = (userObj, authToken) => {
      sessionStorage.setItem('sparkomind_active_session', 'true');
      sessionStorage.setItem('sparkomind_session_active', 'true');
      sessionStorage.setItem('sparkomind_auth_timestamp', String(Date.now()));

      if (rememberMe) {
        localStorage.setItem('sparkomind_remember_me', 'true');
        localStorage.setItem('sparkomind_remember_session', 'true');
        localStorage.setItem('sparkomind_remembered_email', identity);
      } else {
        localStorage.removeItem('sparkomind_remember_me');
        localStorage.removeItem('sparkomind_remember_session');
        localStorage.removeItem('sparkomind_remembered_email');
      }

      if (authToken) {
        localStorage.setItem('sparkomind_token', authToken);
      }
      if (userObj) {
        localStorage.setItem('sparkomind_user', JSON.stringify(userObj));
        if (setUser) setUser(userObj);
      }
      navigate('/zones');
    };

    // Helper: Execute a single login attempt against backend
    const callBackendLogin = async () => {
      if (login) {
        try {
          const res = await login({
            email: identity,
            password: formData.password,
            rememberMe
          });
          return res;
        } catch (err) {
          return {
            success: false,
            statusCode: err.statusCode || 500,
            message: err.message || 'Network error'
          };
        }
      }

      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: identity,
          password: formData.password
        })
      });
      const data = await response.json();
      if (!response.ok) {
        return {
          success: false,
          statusCode: response.status,
          message: data.message || 'Login failed.'
        };
      }
      return {
        success: true,
        user: data.user,
        token: data.token
      };
    };

    const maxRetries = 2; // Up to 2 retries (total 3 attempts)
    let finalError = null;
    let isServerUnreachable = false;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          setButtonText('Connecting to SparkoMind...');
          await new Promise((resolve) => setTimeout(resolve, 1500));
          setButtonText('Logging In...');
        }

        const res = await callBackendLogin();

        if (res.success && res.user) {
          // Success: cache user credentials asynchronously for future offline demo fallback
          saveVerifiedUser(res.user, formData.password).catch(() => {});
          const activeToken = res.token || localStorage.getItem('sparkomind_token') || `sparko_auth_${Date.now()}`;
          persistSession(res.user, activeToken);
          return;
        }

        const msg = res.message || '';
        const isNotFound = res.statusCode === 404 || /not found|does not exist|no account|unregistered/i.test(msg);
        const isWrongCreds = res.statusCode === 400 || res.statusCode === 401 || /invalid credentials|incorrect password/i.test(msg);

        // If explicitly not found or wrong password, do NOT retry
        if (isNotFound) {
          setNotRegistered(true);
          setErrorMsg('');
          setIsLoading(false);
          setButtonText('Login');
          return;
        }

        if (isWrongCreds) {
          setErrorMsg(msg || 'Invalid credentials. Please try again.');
          setIsLoading(false);
          setButtonText('Login');
          return;
        }

        // Server error (>= 500) or cold start
        isServerUnreachable = true;
        finalError = msg;
        console.warn(`[Login] Attempt ${attempt + 1}/${maxRetries + 1} server unavailable:`, msg);
      } catch (networkErr) {
        isServerUnreachable = true;
        finalError = networkErr.message;
        console.warn(`[Login] Attempt ${attempt + 1}/${maxRetries + 1} network error:`, networkErr);
      }
    }

    // 2. SEAMLESS VERIFIED LOCAL ACCOUNT FALLBACK (ZERO DEMO LOCKOUT)
    if (isServerUnreachable) {
      console.info('[Login] Backend unreachable after retries. Checking verified local accounts...');
      try {
        const localUser = await verifyLocalCredentials(identity, formData.password);
        if (localUser) {
          console.info('[Login] Seamless verified offline fallback activated for:', localUser.email);
          await saveVerifiedUser(localUser, formData.password);
          const fallbackToken = `sparko_offline_verified_${Date.now()}`;
          persistSession(localUser, fallbackToken);
          return;
        }
      } catch (localErr) {
        console.warn('[Login] Local auth check error:', localErr);
      }

      setErrorMsg('Auth service is starting. Please try again in a moment.');
    } else if (finalError) {
      setErrorMsg(finalError || 'Unable to log in. Please check your credentials.');
    }

    setIsLoading(false);
    setButtonText('Login');
  };

  return (
    <div className={styles.loginCanvas}>
      {/* Top Back to Home Navigation */}
      <Link to="/" className={styles.backHomeBtn}>
        <ArrowLeft size={16} />
        <span>Back to Home</span>
      </Link>

      <div className={styles.splitContainer}>
        {/* Left Artwork Showcase */}
        <div className={styles.leftShowcase}>
          <img
            src={loginShowcaseImg}
            alt="SparkoMind Cognitive Brain Training Ecosystem"
            className={styles.showcaseImg}
          />
        </div>

        {/* Right Form Card */}
        <div className={styles.rightFormCard}>
          <div className={styles.formHeader}>
            <h1 className={styles.formTitle}>Welcome Back</h1>
            <p className={styles.formSubtitle}>Log in to continue your personalized cognitive journey.</p>
          </div>

          {/* Conditional Error Alerts */}
          {notRegistered ? (
            <div className={styles.unregisteredAlert} role="alert">
              <AlertCircle size={18} className={styles.alertIcon} />
              <div className={styles.alertContent}>
                <span>No account found with this email. </span>
                <Link to="/register" className={styles.alertSignUpLink}>
                  Please sign up first!
                </Link>
              </div>
            </div>
          ) : errorMsg && (
            <div className={styles.errorAlert} role="alert">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmit} className={styles.authForm} noValidate>
            {/* Email/Username Field with Animated Floating Label */}
            <div className={styles.floatingField}>
              <Mail className={styles.inputIcon} size={20} />
              <input
                id="email"
                type="text"
                name="email"
                placeholder=" "
                value={formData.email}
                onChange={handleChange}
                onFocus={handleInputFocus}
                autoComplete="username"
                className={`${styles.floatingInput} ${formData.email ? styles.hasValue : ''}`}
                required
              />
              <label htmlFor="email" className={styles.floatingLabel}>
                Enter your email or username
              </label>
            </div>

            {/* Password Field with Animated Floating Label */}
            <div className={styles.floatingField}>
              <Lock className={styles.inputIcon} size={20} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder=" "
                value={formData.password}
                onChange={handleChange}
                onFocus={handleInputFocus}
                autoComplete="current-password"
                className={`${styles.floatingInput} ${formData.password ? styles.hasValue : ''}`}
                required
              />
              <label htmlFor="password" className={styles.floatingLabel}>
                Enter your password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={styles.eyeToggleBtn}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Options Row */}
            <div className={styles.optionsRow}>
              <label className={styles.rememberMeLabel}>
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={rememberMe}
                  onChange={handleChange}
                  className={styles.checkbox}
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className={styles.forgotPasswordLink}>
                Forgot Password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={styles.primarySubmitBtn}
              disabled={isLoading}
            >
              {isLoading ? buttonText : 'Login'}
            </button>
          </form>

          {/* Footer Navigation */}
          <p className={styles.footerText}>
            Don't have an account?{' '}
            <Link to="/register" className={styles.signUpLink}>
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
