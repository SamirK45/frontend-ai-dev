import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, UserRound } from "lucide-react";
import { useContext } from "react";
import { UserContext } from "../../context/user.context";

const Profile = () => {
  const { user } = useContext(UserContext);
  const displayName = user?.name || user?.email?.split("@")[0] || "Developer";

  return (
    <main className="profile-shell">
      <header className="settings-topbar">
        <Link to="/home" className="settings-back-link"><ArrowLeft size={16} /> Back to projects</Link>
        <span>Profile</span>
      </header>
      <section className="profile-card">
        <div className="profile-avatar"><UserRound size={28} /></div>
        <p className="profile-eyebrow">YOUR ACCOUNT</p>
        <h1>{displayName}</h1>
        <p className="profile-email">{user?.email}</p>
        <span className={`profile-verification ${user?.isVerified ? "profile-verified" : ""}`}>
          {user?.isVerified ? "Email verified" : "Email not verified"}
        </span>
        <Link to="/profile-settings" className="profile-settings-link">
          Manage account settings <ArrowUpRight size={15} />
        </Link>
      </section>
    </main>
  );
};

export default Profile;
