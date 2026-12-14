import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "../config/axios.js";
import { emailContext } from "../context/email.context.jsx";
import {
  Check, Circle, Eye, EyeOff, ArrowRight, Lock, Mail, User, Shield,
} from "lucide-react";
import { ToastContainer, toast } from 'react-toastify';
import AuthShowcase from "./AuthShowcase.jsx";

const PASSWORD_SYMBOLS = "-#!$@£%^&*()_+|~=`{}[]:\";'<>?,./\\ ";

const Register = () => {
  const [email, setEmailValue] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const navigate = useNavigate();
  const { setEmail } = useContext(emailContext);
  const hasPasswordSymbol = [...password].some((character) => PASSWORD_SYMBOLS.includes(character));

  const passwordCriteria = [
    { id: "length", label: "At least 8 characters", met: password.length >= 8 },
    { id: "uppercase", label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { id: "lowercase", label: "One lowercase letter", met: /[a-z]/.test(password) },
    { id: "number", label: "One number", met: /\d/.test(password) },
    {
      id: "symbol",
      label: "One symbol (e.g. !, @, #)",
      met: hasPasswordSymbol,
    },
  ];
  const passwordStrength = passwordCriteria.filter((criterion) => criterion.met).length;

  // Allowed popular email domains
  const ALLOWED_DOMAINS = [
    "gmail.com", "googlemail.com",
    "outlook.com", "hotmail.com", "live.com", "msn.com",
    "yahoo.com", "yahoo.co.in", "yahoo.co.uk",
    "protonmail.com", "proton.me",
    "icloud.com", "me.com", "mac.com",
    "aol.com",
    "zoho.com", "zohomail.in",
    "mail.com",
    "yandex.com", "yandex.ru",
    "tutanota.com", "tuta.io",
    "fastmail.com",
    "gmx.com", "gmx.net",
    "rediffmail.com",
    "yopmail.com", "mailforspam.com", "mailinator.com",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const newErrors = {};

    // Email domain validation
    const emailDomain = email.split("@")[1]?.toLowerCase();
    if (!emailDomain || !ALLOWED_DOMAINS.includes(emailDomain)) {
      newErrors.email =
        "Please use a valid email from a popular provider (Gmail, Outlook, Yahoo, etc.)";
    }

    if (passwordCriteria.some((criterion) => !criterion.met)) {
      newErrors.password =
        "Meet all password requirements listed below.";
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      const res = await axios.post("/users/register", {
        name: fullName.trim(),
        email,
        password,
      });
      setEmail(res.data.user.email);
      toast.success("Verification email sent to your inbox!");
      setTimeout(() => navigate("/verify-email"), 1000);
    } catch (err) {
      console.error("Registration error:", err);
      const errorMessage =
        err.response?.data?.errors ||
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        "Registration failed";

      setErrors({ submit: Array.isArray(errorMessage) ? errorMessage[0].msg : errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const strengthColors = ["#ba6157", "#a97650", "#9a8b57", "#66846a", "#4d785b"];
  const strengthLabels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];

  return (
    <div className="auth-page auth-page-split auth-page-register">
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

      {/* Create-account form */}
      <div className="auth-container">
        <motion.div
          className="auth-page-form auth-page-form-register"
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
            <div className="auth-icon-badge auth-icon-badge-purple">
              <Shield size={24} />
            </div>
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Join the future of AI-powered development</p>
          </motion.div>

            <form onSubmit={handleSubmit} className="auth-form">
              {/* Full name */}
              <motion.div
                className={`auth-field ${focusedField === "name" ? "auth-field-focused" : ""}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35, duration: 0.5 }}
              >
                <label className="auth-label" htmlFor="reg-name">Full Name</label>
                <div className="auth-input-wrap">
                  <User size={16} className="auth-input-icon" />
                  <input
                    type="text"
                    id="reg-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    className="auth-input"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div
                className={`auth-field ${focusedField === "email" ? "auth-field-focused" : ""}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <label className="auth-label" htmlFor="reg-email">Email Address</label>
                <div className="auth-input-wrap">
                  <Mail size={16} className="auth-input-icon" />
                  <input
                    type="email"
                    id="reg-email"
                    value={email}
                    onChange={(e) => setEmailValue(e.target.value)}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    className="auth-input"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <motion.p className="auth-field-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {errors.email}
                  </motion.p>
                )}
              </motion.div>

              {/* Password */}
              <motion.div
                className={`auth-field ${focusedField === "password" ? "auth-field-focused" : ""}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45, duration: 0.5 }}
              >
                <label className="auth-label" htmlFor="reg-password">Password</label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="reg-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    className="auth-input"
                    placeholder="••••••••"
                    required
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

                <div className="password-strength">
                  <div className="password-meter-row">
                    <div className="strength-bars">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="strength-bar"
                          style={{
                            background: i < passwordStrength
                              ? strengthColors[passwordStrength - 1]
                              : "#e4e9ef",
                          }}
                        />
                      ))}
                    </div>
                    <span
                      className="strength-text"
                      role="status"
                      aria-live="polite"
                      style={{ color: strengthColors[Math.max(passwordStrength - 1, 0)] }}
                    >
                      {passwordStrength > 0 ? strengthLabels[passwordStrength - 1] : "Password strength"}
                    </span>
                  </div>
                  <ul className="password-criteria" aria-label="Password requirements">
                    {passwordCriteria.map((criterion) => (
                      <li
                        key={criterion.id}
                        className={`password-criterion${criterion.met ? " password-criterion-met" : ""}`}
                      >
                        {criterion.met
                          ? <Check size={14} aria-hidden="true" />
                          : <Circle size={12} aria-hidden="true" />}
                        <span>{criterion.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {errors.password && (
                  <motion.p className="auth-field-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {errors.password}
                  </motion.p>
                )}
              </motion.div>

              {/* Confirm password */}
              <motion.div
                className={`auth-field ${focusedField === "confirm" ? "auth-field-focused" : ""}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <label className="auth-label" htmlFor="reg-confirm">Confirm Password</label>
                <div className="auth-input-wrap">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="reg-confirm"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocusedField("confirm")}
                    onBlur={() => setFocusedField(null)}
                    className="auth-input"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <motion.p className="auth-field-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {errors.confirmPassword}
                  </motion.p>
                )}
              </motion.div>

              {/* Submit error */}
              <AnimatePresence>
                {errors.submit && (
                  <motion.div
                    className="auth-error"
                    initial={{ opacity: 0, y: -10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -10, height: 0 }}
                  >
                    <span>⚠️ {errors.submit}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <motion.button
                type="submit"
                className="auth-submit-btn auth-submit-btn-purple"
                disabled={isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.5 }}

              >
                {isLoading ? (
                  <div className="auth-spinner" />
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
              <ToastContainer />
            </form>

            {/* Footer */}
            <motion.p
              className="auth-footer-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              Already have an account?{" "}
              <Link to="/login" className="auth-link">
                Sign in
              </Link>
            </motion.p>

            {/* Terms */}
            <motion.p
              className="auth-terms"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              By registering, you agree to our{" "}
              <a href="#" className="auth-link">Terms of Service</a> and{" "}
              <a href="#" className="auth-link">Privacy Policy</a>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
