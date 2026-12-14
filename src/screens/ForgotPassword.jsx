import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import axios from "../config/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState("request");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requestCode = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await axios.post("/users/forgot-password", { email });
      setMessage(response.data.message);
      setStep("reset");
    } catch (requestError) {
      console.error("Could not request password reset:", requestError);
      setError(requestError.response?.data?.message || "Could not request a reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError("");
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password)) {
      setError("Use at least 8 characters with uppercase, lowercase, a number, and a symbol.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("/users/reset-password", { email, otp, password });
      setMessage(response.data.message);
      setStep("success");
    } catch (requestError) {
      console.error("Could not reset password:", requestError);
      const errors = requestError.response?.data?.errors;
      setError(Array.isArray(errors) ? errors[0]?.msg : requestError.response?.data?.message || "Could not reset your password. Check the code and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-icon"><KeyRound size={18} /></span>
          <span className="auth-logo-text">AI Developer</span>
        </Link>
      </header>
      <main className="auth-container">
        <section className="auth-card">
          <div className="auth-card-content">
            {step === "success" ? (
              <div className="auth-card-header">
                <div className="auth-icon-badge"><Lock size={22} /></div>
                <h1 className="auth-title">Password updated</h1>
                <p className="auth-subtitle">{message}</p>
                <Link to="/login" className="auth-submit-btn auth-reset-link">
                  <span>Return to sign in</span><ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <>
                <div className="auth-card-header">
                  <div className="auth-icon-badge"><KeyRound size={22} /></div>
                  <h1 className="auth-title">{step === "request" ? "Reset your password" : "Choose a new password"}</h1>
                  <p className="auth-subtitle">
                    {step === "request"
                      ? "Enter your account email and we’ll send a reset code."
                      : message || `Enter the code sent to ${email} and choose a new password.`}
                  </p>
                </div>
                {step === "request" ? (
                  <form className="auth-form" onSubmit={requestCode}>
                    <label className="auth-field">
                      <span className="auth-label">Email address</span>
                      <span className="auth-input-wrap">
                        <Mail size={16} className="auth-input-icon" />
                        <input
                          className="auth-input"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                        />
                      </span>
                    </label>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <button className="auth-submit-btn" type="submit" disabled={loading}>
                      {loading ? "Sending…" : "Send reset code"} <ArrowRight size={17} />
                    </button>
                  </form>
                ) : (
                  <form className="auth-form" onSubmit={resetPassword}>
                    <label className="auth-field">
                      <span className="auth-label">6-digit reset code</span>
                      <span className="auth-input-wrap">
                        <KeyRound size={16} className="auth-input-icon" />
                        <input
                          className="auth-input"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          required
                          value={otp}
                          onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="000000"
                        />
                      </span>
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">New password</span>
                      <span className="auth-input-wrap">
                        <Lock size={16} className="auth-input-icon" />
                        <input
                          className="auth-input"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="Create a strong password"
                        />
                        <button className="auth-eye-btn" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
                          {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>
                      </span>
                    </label>
                    <label className="auth-field">
                      <span className="auth-label">Confirm new password</span>
                      <span className="auth-input-wrap">
                        <Lock size={16} className="auth-input-icon" />
                        <input
                          className="auth-input"
                          type="password"
                          autoComplete="new-password"
                          required
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          placeholder="Re-enter your password"
                        />
                      </span>
                    </label>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <button className="auth-submit-btn" type="submit" disabled={loading}>
                      {loading ? "Updating…" : "Update password"} <ArrowRight size={17} />
                    </button>
                    <button className="auth-text-button" type="button" onClick={() => { setStep("request"); setError(""); setMessage(""); }}>
                      Use a different email
                    </button>
                  </form>
                )}
              </>
            )}
            <p className="auth-footer-text">
              Remembered it? <Link to="/login" className="auth-link">Sign in</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ForgotPassword;
