import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  FileCode2,
  FolderKanban,
  FolderPlus,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { UserContext } from "../context/user.context";
import axios from "../config/axios";

const toProjectSlug = (name) =>
  name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "new-project";
const escapeHtml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const STARTERS = {
  blank: {
    label: "Blank project",
    description: "Start with an empty workspace.",
    files: {},
  },
  node: {
    label: "Node.js",
    description: "A minimal HTTP server using Node.js.",
    files: (name) => ({
      "package.json": {
        file: {
          contents: JSON.stringify(
            {
              name: toProjectSlug(name),
              version: "1.0.0",
              scripts: { start: "node server.js" },
            },
            null,
            2,
          ),
        },
      },
      "server.js": {
        file: {
          contents: `const http = require("http");\n\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });\n  res.end("<main><h1>" + ${JSON.stringify(escapeHtml(name))} + "</h1><p>Your Node.js workspace is ready.</p></main>");\n});\n\nserver.listen(3000, "0.0.0.0", () => {\n  console.log("Server listening on port 3000");\n});`,
        },
      },
    }),
  },
  react: {
    label: "React",
    description: "A Vite-powered React application.",
    files: (name) => ({
      "package.json": {
        file: {
          contents: JSON.stringify(
            {
              name: toProjectSlug(name),
              version: "1.0.0",
              type: "module",
              scripts: { start: "vite --host 0.0.0.0" },
              dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
              devDependencies: { vite: "^6.1.0" },
            },
            null,
            2,
          ),
        },
      },
      "index.html": {
        file: {
          contents:
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>' +
            escapeHtml(name) +
            '</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/main.jsx"></script>\n  </body>\n</html>',
        },
      },
      "main.jsx": {
        file: {
          contents:
            'import React from "react";\nimport { createRoot } from "react-dom/client";\nimport App from "./App.jsx";\nimport "./styles.css";\n\ncreateRoot(document.getElementById("root")).render(<App />);',
        },
      },
      "App.jsx": {
        file: {
          contents:
            'import React from "react";\n\nexport default function App() {\n  return (\n    <main className="page">\n      <p className="eyebrow">React starter</p>\n      <h1>Your workspace is ready.</h1>\n      <p>Edit App.jsx to get started.</p>\n    </main>\n  );\n}',
        },
      },
      "styles.css": {
        file: {
          contents:
            'body { margin: 0; font-family: Inter, system-ui, sans-serif; color: #202938; background: #f7f8fa; }\n.page { max-width: 720px; margin: 12vh auto; padding: 32px; }\n.eyebrow { color: #596b86; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; }\nh1 { font-size: clamp(32px, 6vw, 52px); letter-spacing: -.04em; }',
        },
      },
    }),
  },
  reactTs: {
    label: "React + TypeScript",
    description: "React, TypeScript, and Vite in one starter.",
    files: (name) => ({
      "package.json": {
        file: {
          contents: JSON.stringify(
            {
              name: toProjectSlug(name),
              version: "1.0.0",
              type: "module",
              scripts: { start: "vite --host 0.0.0.0" },
              dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" },
              devDependencies: {
                "@types/react": "^19.0.8",
                "@types/react-dom": "^19.0.3",
                vite: "^6.1.0",
                typescript: "^5.7.3",
              },
            },
            null,
            2,
          ),
        },
      },
      "index.html": {
        file: {
          contents:
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>' +
            escapeHtml(name) +
            '</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/main.tsx"></script>\n  </body>\n</html>',
        },
      },
      "main.tsx": {
        file: {
          contents:
            'import React from "react";\nimport { createRoot } from "react-dom/client";\nimport App from "./App";\nimport "./styles.css";\n\ncreateRoot(document.getElementById("root")!).render(<App />);',
        },
      },
      "App.tsx": {
        file: {
          contents:
            'import React from "react";\n\nexport default function App() {\n  return (\n    <main className="page">\n      <p className="eyebrow">React + TypeScript starter</p>\n      <h1>Your workspace is ready.</h1>\n      <p>Edit App.tsx to get started.</p>\n    </main>\n  );\n}',
        },
      },
      "styles.css": {
        file: {
          contents:
            'body { margin: 0; font-family: Inter, system-ui, sans-serif; color: #202938; background: #f7f8fa; }\n.page { max-width: 720px; margin: 12vh auto; padding: 32px; }\n.eyebrow { color: #596b86; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; }\nh1 { font-size: clamp(32px, 6vw, 52px); letter-spacing: -.04em; }',
        },
      },
    }),
  },
};

const getProjectStack = (project) => {
  const files = Object.keys(project.fileTree || {});
  const stack = [];
  if (files.some((file) => /\.tsx?$/.test(file))) stack.push("TypeScript");
  if (files.some((file) => /\.jsx?$/.test(file))) stack.push("JavaScript");
  if (files.some((file) => /\.jsx?$/.test(file))) {
    const app = project.fileTree?.["App.jsx"]?.file?.contents || "";
    if (app.includes("return (") || app.includes("export default function")) {
      stack.push("React");
    }
  }
  if (files.includes("package.json") && !stack.length) stack.push("Node.js");
  return stack.length ? [...new Set(stack)].slice(0, 2) : ["Starter"];
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const Dashboard = () => {
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [createError, setCreateError] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("all");
  const [section, setSection] = useState("dashboard");
  const [sort, setSort] = useState("recent");
  const [showCreate, setShowCreate] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [template, setTemplate] = useState("blank");
  const [creating, setCreating] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const loadProjects = async () => {
    setLoadError("");
    setLoading(true);
    try {
      const response = await axios.get("/projects/all");
      setProjects(Array.isArray(response.data.projects) ? response.data.projects : []);
    } catch (error) {
      console.error("Could not load projects:", error);
      setLoadError("Your projects could not be loaded. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const accessibleProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = projects.filter((project) => {
      const matchesSearch = project.name?.toLowerCase().includes(query);
      const isShared = (project.users?.length || 0) > 1;
      return matchesSearch && (view === "shared" ? isShared : true);
    });

    return filtered.sort((a, b) => {
      if (sort === "name") return (a.name || "").localeCompare(b.name || "");
      return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
    });
  }, [projects, search, sort, view]);

  const openProject = (project) => {
    navigate("/project", { state: { project } });
  };

  const createProject = async (event) => {
    event.preventDefault();
    const trimmedName = projectName.trim();
    if (!trimmedName || creating) return;

    setCreating(true);
    setCreateError("");
    try {
      const response = await axios.post("/projects/create", { name: trimmedName });
      let createdProject = response.data;
      const starter = STARTERS[template];
      const files = typeof starter.files === "function"
        ? starter.files(trimmedName)
        : starter.files;

      if (Object.keys(files).length) {
        try {
          const update = await axios.put("/projects/update-fileTree", {
            projectId: createdProject._id,
            fileTree: files,
          });
          createdProject = update.data.project;
        } catch (error) {
          console.error("Project created but starter files could not be saved:", error);
          setProjects((current) => [createdProject, ...current]);
          setShowCreate(false);
          setProjectName("");
          setCreateError("");
          navigate("/project", {
            state: {
              project: { ...createdProject, fileTree: files },
              notice: "Project created, but its starter files could not be saved. Save your changes after reconnecting.",
            },
          });
          return;
        }
      }

      setProjects((current) => [createdProject, ...current]);
      setShowCreate(false);
      setProjectName("");
      setTemplate("blank");
      openProject(createdProject);
    } catch (error) {
      console.error("Could not create project:", error);
      const message = error.response?.data?.message || error.response?.data || "Project could not be created. Please try again.";
      setCreateError(typeof message === "string" ? message : "Project could not be created. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const deleteProject = async (project, event) => {
    event.stopPropagation();
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`/projects/delete/${project._id}`);
      setProjects((current) => current.filter((item) => item._id !== project._id));
    } catch (error) {
      console.error("Could not delete project:", error);
      setLoadError("This project could not be deleted. Please try again.");
    }
  };

  const logout = async () => {
    setLogoutError("");
    try {
      await axios.get("/users/logout");
      localStorage.removeItem("token");
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Could not revoke session:", error);
      setLogoutError("Could not securely sign out. Check your connection and try again.");
    }
  };

  const username = user?.name || user?.email?.split("@")[0] || "there";
  const initials = username.charAt(0).toUpperCase();
  const recentProjects = accessibleProjects.slice(0, 4);
  const renderProjectCard = (project) => (
    <article
      className="dashboard-project-card"
      tabIndex={0}
      role="button"
      onClick={() => openProject(project)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProject(project);
        }
      }}
      aria-label={`Open ${project.name}`}
      key={project._id}
    >
      <div className="dashboard-card-top">
        <span className="dashboard-card-icon"><FolderKanban size={18} /></span>
        <button className="dashboard-card-menu" onClick={(event) => deleteProject(project, event)} aria-label={`Delete ${project.name}`} title="Delete project">
          <MoreHorizontal size={18} />
        </button>
      </div>
      <h3>{project.name}</h3>
      <p className="dashboard-card-description">
        {project.description || "Open this workspace to continue building."}
      </p>
      <div className="dashboard-card-tags">
        {getProjectStack(project).map((name) => <span key={name}>{name}</span>)}
      </div>
      <div className="dashboard-card-footer">
        <span><Clock3 size={14} /> {formatDate(project.updatedAt || project.createdAt)}</span>
        <span><Users size={14} /> {project.users?.length || 0} {(project.users?.length || 0) === 1 ? "member" : "members"}</span>
      </div>
    </article>
  );

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <button className="dashboard-brand" onClick={() => { setSection("dashboard"); setView("all"); }} aria-label="AI Developer home">
          <span className="dashboard-brand-mark"><Code2 size={19} /></span>
          <span>AI Developer</span>
        </button>

        <div className="dashboard-nav-label">Workspace</div>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <button className={`dashboard-nav-item ${section === "dashboard" ? "dashboard-nav-item-active" : ""}`} onClick={() => { setSection("dashboard"); setView("all"); }}>
            <LayoutDashboard size={17} /> <span>Dashboard</span>
          </button>
          <button className={`dashboard-nav-item ${section === "projects" ? "dashboard-nav-item-active" : ""}`} onClick={() => { setSection("projects"); setView("all"); }}>
            <FolderKanban size={17} /> <span>My projects</span>
          </button>
          <button className={`dashboard-nav-item ${section === "shared" ? "dashboard-nav-item-active" : ""}`} onClick={() => { setSection("shared"); setView("shared"); }}>
            <Users size={17} /> <span>Shared workspaces</span>
          </button>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <button className="dashboard-nav-item" onClick={() => setShowCreate(true)}>
            <FolderPlus size={17} /> <span>Project starters</span>
          </button>
          <button className="dashboard-nav-item" onClick={() => navigate("/profile-settings")}>
            <Settings size={17} /> <span>Settings</span>
          </button>
          <div className="dashboard-sidebar-profile">
            <div className="dashboard-avatar">{initials}</div>
            <div className="dashboard-profile-copy">
              <span>{username}</span>
              <small>{user?.email}</small>
            </div>
            <button className="dashboard-icon-button" onClick={logout} aria-label="Log out" title="Log out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <label className="dashboard-top-search">
            <Search size={17} aria-hidden="true" />
            <input
              aria-label="Search projects"
              placeholder="Search projects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
          <div className="dashboard-top-actions">
            <button className="dashboard-primary-button" onClick={() => { setShowCreate(true); setCreateError(""); }}>
              <Plus size={17} /> Create project
            </button>
            <div className="dashboard-profile-menu">
              <button
                className="dashboard-avatar dashboard-avatar-button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
              >
                {initials}
                <ChevronDown size={13} />
              </button>
              {profileOpen && (
                <div className="dashboard-profile-popover">
                  <button onClick={() => { setProfileOpen(false); navigate("/profile"); }}>Profile</button>
                  <button onClick={() => { setProfileOpen(false); navigate("/profile-settings"); }}>Settings</button>
                  <button onClick={logout}>Log out</button>
                </div>
              )}
            </div>
          </div>
          {logoutError && <p className="dashboard-logout-error" role="alert">{logoutError}</p>}
        </header>

        <main className="dashboard-main">
          <section className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">DEVELOPMENT WORKSPACE</p>
              <h1>Welcome back, {username}</h1>
              <p>Pick up where you left off or start something new.</p>
            </div>
            <div className="dashboard-summary">
              <span className="dashboard-summary-icon"><FolderKanban size={17} /></span>
              <span><strong>{projects.length}</strong><small> accessible projects</small></span>
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Recent projects</h2>
                <p>Your latest workspaces, ready to continue.</p>
              </div>
              <button className="dashboard-text-button" onClick={() => { setSection("projects"); setView("all"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                View all <ArrowDownWideNarrow size={15} />
              </button>
            </div>
            {loading ? (
              <div className="dashboard-loading"><LoaderCircle size={20} className="dashboard-spin" /> Loading projects…</div>
            ) : loadError ? (
              <div className="dashboard-inline-error" role="alert">
                <span>{loadError}</span>
                <button onClick={loadProjects}>Try again</button>
              </div>
            ) : recentProjects.length ? (
              <div className="dashboard-project-grid dashboard-recent-grid">
                {recentProjects.map(renderProjectCard)}
              </div>
            ) : (
              <div className="dashboard-empty">
                <span className="dashboard-empty-icon"><FolderKanban size={22} /></span>
                <h3>No projects yet</h3>
                <p>Create a project and your workspace will appear here.</p>
                <button className="dashboard-primary-button" onClick={() => setShowCreate(true)}><Plus size={16} /> Create your first project</button>
              </div>
            )}
          </section>

          <section className="dashboard-section dashboard-all-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>{section === "shared" ? "Shared workspaces" : "My projects"}</h2>
                <p>{view === "shared" ? "Projects with multiple workspace members." : "All projects you can access."}</p>
              </div>
              <label className="dashboard-sort">
                <ArrowUpDown size={15} />
                <select aria-label="Sort projects" value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="recent">Recently updated</option>
                  <option value="name">Name</option>
                </select>
              </label>
            </div>
            {!loading && !loadError && (
              accessibleProjects.length ? (
                <div className="dashboard-project-grid">
                  {accessibleProjects.map(renderProjectCard)}
                </div>
              ) : (
                <div className="dashboard-empty dashboard-empty-compact">
                  <span className="dashboard-empty-icon"><Search size={20} /></span>
                  <h3>{search ? "No matching projects" : "Nothing to show here"}</h3>
                  <p>{search ? "Try another search term." : "Projects shared with multiple members will appear here."}</p>
                  {search && <button className="dashboard-text-button" onClick={() => setSearch("")}>Clear search</button>}
                </div>
              )
            )}
          </section>
        </main>
      </div>

      {showCreate && (
        <div className="dashboard-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !creating) setShowCreate(false);
        }}>
          <section className="dashboard-modal" role="dialog" aria-modal="true" aria-labelledby="create-project-title">
            <div className="dashboard-modal-heading">
              <div className="dashboard-modal-icon"><FolderPlus size={19} /></div>
              <div>
                <h2 id="create-project-title">Create a project</h2>
                <p>Choose a starter and open your workspace.</p>
              </div>
              <button className="dashboard-icon-button" onClick={() => setShowCreate(false)} disabled={creating} aria-label="Close dialog">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={createProject}>
              <label className="dashboard-field">
                <span>Project name</span>
                <input
                  autoFocus
                  required
                  maxLength={60}
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                  placeholder="e.g. Customer portal"
                />
              </label>
              <fieldset className="dashboard-template-field">
                <legend>Starter template</legend>
                <div className="dashboard-template-options">
                  {Object.entries(STARTERS).map(([key, item]) => (
                    <button
                      type="button"
                      key={key}
                      className={`dashboard-template-option ${template === key ? "dashboard-template-selected" : ""}`}
                      onClick={() => setTemplate(key)}
                      aria-pressed={template === key}
                    >
                      <span className="dashboard-template-check">{template === key && <Check size={12} />}</span>
                      <span className="dashboard-template-icon">{key === "blank" ? <FileCode2 size={17} /> : <Code2 size={17} />}</span>
                      <span><strong>{item.label}</strong><small>{item.description}</small></span>
                    </button>
                  ))}
                </div>
              </fieldset>
              {createError && <p className="dashboard-form-error" role="alert">{createError}</p>}
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setShowCreate(false)} disabled={creating}>Cancel</button>
                <button type="submit" className="dashboard-primary-button" disabled={creating || !projectName.trim()}>
                  {creating ? <LoaderCircle size={16} className="dashboard-spin" /> : <Plus size={16} />}
                  {creating ? "Creating…" : "Create project"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
