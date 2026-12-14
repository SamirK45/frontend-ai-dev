import { Check } from "lucide-react";
import WorkspacePreview from "./WorkspacePreview.jsx";

const AuthShowcase = () => {
  return (
    <aside className="auth-showcase">
      <div className="auth-showcase-grid" aria-hidden="true" />
      <div className="auth-showcase-content">
        <div className="auth-showcase-copy">
          <div className="auth-showcase-eyebrow">
            <span className="auth-showcase-status" />
            AI-POWERED DEVELOPMENT
          </div>
          <h2>Make room for <span>big ideas.</span></h2>
          <p>A focused workspace to turn ambitious ideas into working software, one thoughtful step at a time.</p>
        </div>

        <div className="auth-showcase-workspace">
          <WorkspacePreview />
        </div>

        <div className="auth-showcase-points">
          <span><Check size={14} /> Build at your own pace</span>
          <span><Check size={14} /> Keep every idea in one place</span>
        </div>
      </div>
      <div className="auth-showcase-orb auth-showcase-orb-one" aria-hidden="true" />
      <div className="auth-showcase-orb auth-showcase-orb-two" aria-hidden="true" />
    </aside>
  );
};

export default AuthShowcase;
