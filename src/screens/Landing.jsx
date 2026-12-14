import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  Code2,
  FolderTree,
  Play,
  Sparkles,
  UsersRound,
} from "lucide-react";
import WorkspacePreview from "./WorkspacePreview.jsx";

const FEATURES = [
  {
    icon: FolderTree,
    title: "Keep projects organized",
    description:
      "Create projects, browse their files, and return to recent work from one focused dashboard.",
  },
  {
    icon: Bot,
    title: "Work alongside AI",
    description:
      "Ask questions, get help with code, and troubleshoot while keeping your project workspace close at hand.",
  },
  {
    icon: Play,
    title: "Run code in the browser",
    description:
      "Start supported projects with the built-in browser runtime, then review output and the live preview.",
  },
  {
    icon: UsersRound,
    title: "Share a workspace",
    description:
      "Add collaborators to a project and work from a common set of project files.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Create a project",
    description: "Start from a blank workspace or choose a supported starter template.",
  },
  {
    number: "02",
    title: "Build with your tools",
    description: "Edit files, ask the AI assistant for help, and run your project in the browser.",
  },
  {
    number: "03",
    title: "Share your work",
    description: "Invite collaborators to the project when you are ready to build together.",
  },
];

export default function Landing() {
  return (
    <div className="marketing-page">
      <header className="marketing-header">
        <nav className="marketing-nav" aria-label="Main navigation">
          <Link to="/" className="marketing-brand" aria-label="AI Developer home">
            <span className="marketing-brand-icon"><Code2 size={18} /></span>
            <span>AI <strong>Developer</strong></span>
          </Link>

          <div className="marketing-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#workspace-preview">Workspace</a>
          </div>

          <div className="marketing-nav-actions">
            <Link to="/login" className="marketing-signin">Sign in</Link>
            <Link to="/register" className="marketing-nav-cta">
              Create account <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
      <section className="marketing-hero">
        <div className="marketing-hero-copy">
          <div className="marketing-eyebrow">
            <span className="marketing-eyebrow-mark"><Sparkles size={13} /></span>
            Your development workspace, with AI
          </div>
          <h1>Make room for<br /><span>better building.</span></h1>
          <p>
            Plan, write, and run code in a collaborative workspace with an AI
            assistant close at hand.
          </p>
          <div className="marketing-hero-actions">
            <Link to="/register" className="marketing-button-primary">
              Create your workspace <ArrowRight size={17} />
            </Link>
            <a href="#features" className="marketing-button-secondary">
              Explore the workspace <ArrowDown size={16} />
            </a>
          </div>
          <div className="marketing-hero-note">
            <Check size={14} />
            Start with a blank project or a ready-to-use template
          </div>
        </div>

        <div className="marketing-hero-visual" id="workspace-preview">
          <div className="marketing-visual-backdrop" aria-hidden="true" />
          <WorkspacePreview />
          <div className="marketing-preview-caption">
            <span className="marketing-caption-dot" />
            One workspace for your code, assistant, and runtime
          </div>
        </div>
      </section>

      <section className="marketing-feature-section" id="features">
        <div className="marketing-section-heading">
          <span className="marketing-section-kicker">A calmer way to build</span>
          <h2>Everything you need to move<br className="marketing-desktop-break" /> from idea to working code.</h2>
          <p>Keep the tools you use together, without getting in the way of the work.</p>
        </div>

        <div className="marketing-feature-grid">
          {FEATURES.map(({ icon: Icon, title, description }, index) => (
            <article className="marketing-feature-card" key={title}>
              <span className="marketing-feature-icon"><Icon size={19} /></span>
              <span className="marketing-feature-index">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-process-section" id="how-it-works">
        <div className="marketing-process-heading">
          <span className="marketing-section-kicker">A simple workflow</span>
          <h2>Get started. Stay in flow.</h2>
        </div>
        <div className="marketing-process-grid">
          {STEPS.map((step) => (
            <article className="marketing-process-step" key={step.number}>
              <span className="marketing-step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing-cta-section">
        <div className="marketing-cta-content">
          <span className="marketing-section-kicker">Your next project starts here</span>
          <h2>Build something worth sharing.</h2>
          <p>Open a workspace and bring your next idea to life.</p>
          <Link to="/register" className="marketing-button-primary">
            Get started <ArrowRight size={17} />
          </Link>
        </div>
        <div className="marketing-cta-decoration" aria-hidden="true"><Code2 size={110} /></div>
      </section>
      </main>

      <footer className="marketing-footer">
        <Link to="/" className="marketing-brand">
          <span className="marketing-brand-icon"><Code2 size={16} /></span>
          <span>AI <strong>Developer</strong></span>
        </Link>
        <span className="marketing-footer-copy">A workspace for thoughtful development.</span>
        <div className="marketing-footer-links">
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create account</Link>
        </div>
      </footer>
    </div>
  );
}
