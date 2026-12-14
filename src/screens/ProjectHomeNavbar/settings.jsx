import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, KeyRound, LogOut, Save, UserRound } from "lucide-react";
import { UserContext } from "../../context/user.context";
import axios from "../../config/axios";

const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const Settings = () => {
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileStatus, setProfileStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const updateProfile = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    setProfileError("");
    setProfileStatus("");
    if (!trimmedName || trimmedName.length > 80) {
      setProfileError("Enter a name between 1 and 80 characters.");
      return;
    }

    setSavingProfile(true);
    try {
      const response = await axios.put("/users/profile", { name: trimmedName });
      setUser(response.data.user);
      setName(response.data.user.name);
      setProfileStatus("Profile updated.");
    } catch (error) {
      console.error("Could not update profile:", error);
      setProfileError(error.response?.data?.message || "Could not update your profile. Try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordStatus("");
    if (!strongPassword.test(newPassword)) {
      setPasswordError("Use at least 8 characters with uppercase, lowercase, a number, and a symbol.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const response = await axios.put("/users/password", { currentPassword, newPassword });
      setPasswordStatus(response.data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Could not update password:", error);
      const errors = error.response?.data?.errors;
      setPasswordError(Array.isArray(errors) ? errors[0]?.msg : error.response?.data?.message || "Could not update your password. Try again.");
    } finally {
      setSavingPassword(false);
    }
  };

  const logout = async () => {
    setLoggingOut(true);
    setSessionError("");
    try {
      await axios.get("/users/logout");
      localStorage.removeItem("token");
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Could not revoke session:", error);
      setSessionError("Could not securely end your session. Check your connection and try again.");
      setLoggingOut(false);
    }
  };

  return (
    <div className="settings-shell">
      <header className="settings-topbar">
        <Link to="/home" className="settings-back-link"><ArrowLeft size={16} /> Back to projects</Link>
        <span>Account settings</span>
      </header>
      <main className="settings-main">
        <div className="settings-page-heading">
          <p>ACCOUNT</p>
          <h1>Settings</h1>
          <span>Manage your profile and account security.</span>
        </div>
        {sessionError && <p className="settings-error" role="alert">{sessionError}</p>}

        <section className="settings-card">
          <div className="settings-card-heading">
            <span className="settings-card-icon"><UserRound size={18} /></span>
            <div><h2>Profile information</h2><p>Update the name shown in your workspace.</p></div>
          </div>
          <form onSubmit={updateProfile} className="settings-form">
            <label>
              <span>Full name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
            </label>
            <label>
              <span>Email address</span>
              <input value={user?.email || ""} readOnly aria-readonly="true" />
              <small>Email address cannot be changed here.</small>
            </label>
            {profileError && <p className="settings-error" role="alert">{profileError}</p>}
            {profileStatus && <p className="settings-success" role="status"><Check size={14} /> {profileStatus}</p>}
            <button type="submit" className="settings-submit" disabled={savingProfile}>
              <Save size={15} /> {savingProfile ? "Saving…" : "Save profile"}
            </button>
          </form>
        </section>

        <section className="settings-card">
          <div className="settings-card-heading">
            <span className="settings-card-icon"><KeyRound size={18} /></span>
            <div><h2>Change password</h2><p>Choose a strong password that you do not use elsewhere.</p></div>
          </div>
          <form onSubmit={updatePassword} className="settings-form">
            <label>
              <span>Current password</span>
              <input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
            </label>
            <label>
              <span>New password</span>
              <input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
              <small>At least 8 characters, including upper/lowercase letters, a number, and a symbol.</small>
            </label>
            <label>
              <span>Confirm new password</span>
              <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
            </label>
            {passwordError && <p className="settings-error" role="alert">{passwordError}</p>}
            {passwordStatus && <p className="settings-success" role="status"><Check size={14} /> {passwordStatus}</p>}
            <button type="submit" className="settings-submit" disabled={savingPassword}>
              <KeyRound size={15} /> {savingPassword ? "Updating…" : "Update password"}
            </button>
          </form>
        </section>

        <section className="settings-card settings-security-card">
          <div>
            <h2>Account security</h2>
            <p>Email verification: <strong>{user?.isVerified ? "Verified" : "Not verified"}</strong></p>
          </div>
          <button type="button" className="settings-logout-button" onClick={logout} disabled={loggingOut}>
            <LogOut size={15} /> {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </section>
      </main>
    </div>
  );
};

export default Settings;
