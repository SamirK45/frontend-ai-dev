import { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "../config/axios.js";
import { UserContext } from "../context/user.context.jsx";
import { emailContext } from "../context/email.context.jsx";
import { Eye, EyeOff, ArrowRight, Sparkles, Lock, Mail } from "lucide-react";
import AuthShowcase from "./AuthShowcase.jsx";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [focusedField, setFocusedField] = useState(null);
  const [lockoutExpiry, setLockoutExpiry] = useState(parseInt(localStorage.getItem("lockoutExpiry")) || null);
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);
  const { setEmail: setVerificationEmail } = useContext(emailContext);

  // Handle Lockout timer
  useEffect(() => {
    let timer;
    if (lockoutExpiry) {
      const remaining = lockoutExpiry - Date.now();
      if (remaining > 0) {
        timer = setTimeout(() => {
          setLockoutExpiry(null);
          localStorage.removeItem("lockoutExpiry");
        }, remaining);
      } else {
        setLockoutExpiry(null);
        localStorage.removeItem("lockoutExpiry");
      }
    }
    return () => clearTimeout(timer);
  }, [lockoutExpiry]);

  const isLockedOut = lockoutExpiry && lockoutExpiry > Date.now();

  const submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const response = await axios.post("/users/login", { email, password });
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);
        navigate("/home");
      }
    } catch (error) {
      console.error("Login error:", error);
      if (error.response?.data?.code === "EMAIL_NOT_VERIFIED") {
        setVerificationEmail(email);
        navigate("/verify-email");
        return;
      }
      if (error.response?.status === 429) {
        const expiry = Date.now() + 15 * 60 * 1000;
        setLockoutExpiry(expiry);
        localStorage.setItem("lockoutExpiry", expiry.toString());
      }

      const errorMessage =
        error.response?.data?.errors ||
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        "Invalid credentials. Please try again.";

      setError(Array.isArray(errorMessage) ? errorMessage[0].msg : errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page-split auth-page-login">
      {/* Header */}
      <motion.header
        className="auth-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Link to="/" className="auth-logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">Code<span className="logo-accent">Mate</span> AI</span>
        </Link>
      </motion.header>

      <AuthShowcase />

      {/* Sign-in form */}
      <div className="auth-container">
        <motion.div
          className="auth-page-form"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            className="auth-form-header"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div className="auth-icon-badge">
              <Sparkles size={24} />
            </div>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">Sign in to continue building with AI</p>
          </motion.div>

            <form onSubmit={submit} className="auth-form">
              {/* Email field */}
              <motion.div
                className={`auth-field ${focusedField === "email" ? "auth-field-focused" : ""}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <label className="auth-label" htmlFor="login-email">
                  Email Address
                </label>
                <div className="auth-input-wrap">
                  <Mail size={16} className="auth-input-icon" />
                  <input
                    type="email"
                    id="login-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    className="auth-input"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                  />
                </div>
              </motion.div>

              {/* Password field */}
              <motion.div
                className={`auth-field ${focusedField === "password" ? "auth-field-focused" : ""}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <label className="auth-label" htmlFor="login-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    className="auth-input"
                    placeholder={isLockedOut ? "Locked out for 15 mins" : "••••••••"}
                    required
                    autoComplete="current-password"
                    disabled={isLockedOut}
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </motion.div>

              <div className="auth-forgot-row">
                <Link to="/forgot-password" className="auth-link">Forgot password?</Link>
              </div>

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    className="auth-error"
                    initial={{ opacity: 0, y: -10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -10, height: 0 }}
                  >
                    <span>⚠️ {error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit button */}
              <motion.button
                type="submit"
                className="auth-submit-btn"
                disabled={isLoading || isLockedOut}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                {isLoading ? (
                  <div className="auth-spinner" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
            </form>

            {/* Footer */}
            <motion.p
              className="auth-footer-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              Don&apos;t have an account?{" "}
              <Link to="/register" className="auth-link">
                Create one
              </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
