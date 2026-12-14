import React, {
  useState,
  useContext,
  useEffect,
  useRef,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "../config/axios";
import {
  initializeSocket,
  receiveMessage,
  sendMessage,
  removeMessage,
  disconnectSocket
} from "../config/socket";
import { UserContext } from "../context/user.context";
import Markdown from "markdown-to-jsx";
import hljs from "highlight.js";
import "highlight.js/styles/github.css";
import { getWebContainer } from "../config/webContainer";
import {
  ArrowLeft,
  Brain,
  ExternalLink,
  Eye,
  Users,
  UserPlus,
  X,
  Send,
  ChevronDown,
  ChevronUp,
  Play,
  FolderOpen,
  Code2,
  Globe,
  ChevronRight,
  LoaderCircle,
  MessageSquare,
  Bot,
  FileCode2,
  Pencil,
  Zap,
  Save,
  Square,
  Terminal,
  RefreshCw,
  FilePlus,
  Check,
  Trash2,
  GripVertical,
} from "lucide-react";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function SyntaxHighlightedCode(props) {
  const ref = useRef(null);

  React.useEffect(() => {
    if (ref.current && props.className?.includes("lang-") && window.hljs) {
      window.hljs.highlightElement(ref.current);
      ref.current.removeAttribute("data-highlighted");
    }
  }, [props.className, props.children]);

  return <code {...props} ref={ref} />;
}

const Project = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isSidePanelOpen, setisSidePanelOpen] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [users, setusers] = useState([]);
  const [project, setproject] = useState(location.state?.project || {});
  const [messages, setMessages] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const { user } = useContext(UserContext);
  const [fileTree, setfileTree] = useState(location.state?.project?.fileTree || {});

  const [openFiles, setopenFiles] = useState([]);
  const [currentFile, setcurrentFile] = useState(null);
  const [webContainer, setwebContainer] = useState(null);
  const [iframeUrl, setiframeUrl] = useState(null);
  const [runProcess, setrunProcess] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [runtimePanel, setRuntimePanel] = useState("preview");
  const [runtimeOutput, setRuntimeOutput] = useState("");
  const runtimePanelRef = useRef(null);
  const editorWorkspaceRef = useRef(null);
  const runtimeOutputRef = useRef(null);
  const shouldFollowRuntimeOutput = useRef(true);
  const terminalDragRef = useRef(null);
  const [terminalPosition, setTerminalPosition] = useState({ x: 0, y: 0 });
  const [previewVersion, setPreviewVersion] = useState(0);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const [activeTab, setActiveTab] = useState("prompt");
  const messageBox = useRef(null);
  const textareaRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(null);

  const [newFile, setNewFile] = useState("");
  const [showNewFileInput, setShowNewFileInput] = useState(false);

  useEffect(() => {
    if (!project._id) {
      navigate("/home", { replace: true });
      return;
    }

    initializeSocket(project._id);

    if (!webContainer) {
      getWebContainer().then((container) => {
        if (!container) {
          throw new Error("WebContainer could not be started.");
        }
        setwebContainer(container);
        container.on("server-ready", (port, url) => {
          console.log(`Server is ready at ${url}:${port}`);
          setiframeUrl(url);
          setRuntimePanel("preview");
          setIsRunning(true);
        });
      }).catch((error) => {
        console.error("Could not start WebContainer:", error);
        toast.error("The browser code environment could not be started.");
      });
    }

    const handleProjectMessage = (data) => {
      setCurrentUser(data.sender);

      // Check if sender is the current user (handle both string and object sender)
      const senderEmail =
        typeof data.sender === "object" ? data.sender?.email : data.sender;
      const isAi = typeof data.sender === "object" && data.sender?._id === "ai";

      if (senderEmail !== user.email || isAi) {
        let message;
        try {
          message =
            typeof data.messages === "string"
              ? JSON.parse(data.messages)
              : data.messages;
        } catch (error) {
          // If JSON.parse fails, treat message as plain text
          console.error("Error parsing message:", error);
          message = { text: data.messages };
        }

        try {
          if (message.fileTree) {
            webContainer?.mount(message.fileTree);
            setfileTree(message.fileTree);
          }
        } catch (error) {
          console.error("Error mounting fileTree:", error);
        }

        addNewMessage({ ...data, type: "incoming" });
      }
    };

    receiveMessage("project-message", handleProjectMessage);

    axios
      .get(`/projects/get-project/${project._id}`)
      .then((res) => {
        setproject(res.data.project);
        setfileTree(res.data.project.fileTree);
      })
      .catch((err) => {
        console.log(err);
      });

    axios
      .get("/users/all")
      .then((res) => {
        setusers(res.data.users);
      })
      .catch((err) => {
        console.log(err);
      });

    loadMessages();

    return () => {
      removeMessage("project-message", handleProjectMessage);
      disconnectSocket();
    };
  }, [project._id, user.email, navigate]);

  useEffect(() => {
    if (location.state?.notice) {
      toast.warning(location.state.notice);
    }
  }, [location.state?.notice]);

  useEffect(() => {
    const messageContainer = messageBox.current;
    if (messageContainer) {
      messageContainer.scrollTo({
        top: messageContainer.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatMessages]);

  useEffect(() => {
    const output = runtimeOutputRef.current;
    if (output && shouldFollowRuntimeOutput.current) {
      output.scrollTop = output.scrollHeight;
    }
  }, [runtimeOutput]);

  const loadMessages = async () => {
    try {
      const response = await axios.get(`/messages/project/${project._id}`);
      setChatMessages(response.data);
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const handleUserSelect = (userId) => {
    setSelectedUsers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return Array.from(newSet);
    });
  };

  function addCollaborators() {
    axios
      .put("/projects/add-user", {
        users: Array.from(selectedUsers),
        projectId: location.state.project._id,
      })
      .then((res) => {
        setShowUserModal(false);
        setSelectedUsers([]);
        axios
          .get(`/projects/get-project/${location.state.project._id}`)
          .then((res) => {
            setproject(res.data.project);
            setfileTree(res.data.project.fileTree);
          })
          .catch((err) => console.log(err));
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const addNewMessage = (messageObject) => {
    setChatMessages((prev) => [...prev, messageObject]);
  };

  async function send() {
    if (!messages.trim()) return;

    const newMessage = {
      messages,
      sender: user.email,
      type: "outgoing",
      projectId: project._id,
    };

    try {
      await axios.post("/messages/save", newMessage);

      if (currentUser !== user.email) {
        sendMessage("project-message", newMessage);
      }

      addNewMessage(newMessage);
      setMessages("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  }

  function WriteAiMessage(message) {
    let messageObject;
    try {
      // Handle case where message is already an object
      if (typeof message === "object" && message !== null) {
        messageObject = message;
      } else if (typeof message === "string") {
        messageObject = JSON.parse(message);
      } else {
        messageObject = { text: String(message) };
      }
    } catch {
      messageObject = {
        text: typeof message === "string" ? message : String(message),
      };
    }

    const displayText =
      messageObject.text ||
      (typeof message === "string" ? message : JSON.stringify(message));

    return (
      <div className="proj-ai-card">
        <Markdown
          options={{
            overrides: {
              code: SyntaxHighlightedCode,
            },
          }}
        >
          {displayText}
        </Markdown>
      </div>
    );
  }

  function saveFileTree(ft) {
    axios
      .put("/projects/update-fileTree", {
        projectId: project._id,
        fileTree: ft,
      })
      .then((res) => {
        console.log(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const stopProject = () => {
    if (runProcess) {
      runProcess.kill();
      setrunProcess(null);
    }
    setIsStarting(false);
    setIsRunning(false);
  };

  const appendRuntimeOutput = (value) => {
    setRuntimeOutput((current) => `${current}${value}`);
  };

  const scrollRuntimeOutput = (direction) => {
    const output = runtimeOutputRef.current;
    if (!output) return;

    shouldFollowRuntimeOutput.current = direction === "bottom";
    output.scrollTo({
      top: direction === "top" ? 0 : output.scrollHeight,
      behavior: "smooth",
    });
  };

  const placeTerminalAt = (left, top) => {
    const workspace = editorWorkspaceRef.current?.getBoundingClientRect();
    const terminal = runtimePanelRef.current?.getBoundingClientRect();
    if (!workspace || !terminal) return;

    const minLeft = workspace.left + 8;
    const minTop = workspace.top + 8;
    const boundedLeft = Math.min(
      Math.max(left, minLeft),
      Math.max(minLeft, workspace.right - terminal.width - 8),
    );
    const boundedTop = Math.min(
      Math.max(top, minTop),
      Math.max(minTop, workspace.bottom - terminal.height - 8),
    );
    const baseLeft = workspace.right - 16 - terminal.width;
    const baseTop = workspace.top + (workspace.height - terminal.height) / 2;

    setTerminalPosition({
      x: boundedLeft - baseLeft,
      y: boundedTop - baseTop,
    });
  };

  const startTerminalDrag = (event) => {
    if (event.button !== 0) return;

    const terminal = runtimePanelRef.current?.getBoundingClientRect();
    if (!terminal) return;

    terminalDragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      left: terminal.left,
      top: terminal.top,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveTerminalDrag = (event) => {
    if (!terminalDragRef.current) return;

    placeTerminalAt(
      terminalDragRef.current.left + event.clientX - terminalDragRef.current.pointerX,
      terminalDragRef.current.top + event.clientY - terminalDragRef.current.pointerY,
    );
  };

  const stopTerminalDrag = (event) => {
    terminalDragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleTerminalDragKeyDown = (event) => {
    const movement = {
      ArrowDown: [0, 20],
      ArrowLeft: [-20, 0],
      ArrowRight: [20, 0],
      ArrowUp: [0, -20],
    }[event.key];
    if (!movement) return;

    event.preventDefault();
    const terminal = runtimePanelRef.current?.getBoundingClientRect();
    if (terminal) {
      placeTerminalAt(terminal.left + movement[0], terminal.top + movement[1]);
    }
  };

  const pipeProcessOutput = (process) => {
    process.output
      .pipeTo(
        new WritableStream({
          write(value) {
            appendRuntimeOutput(value);
          },
        }),
      )
      .catch((error) => {
        console.error("Could not read WebContainer output:", error);
        toast.error("Could not read output from the running process.");
      });
  };

  const runProject = async () => {
    if (!webContainer) {
      toast.error("The browser code environment is still starting. Try again shortly.");
      return;
    }

    setIsStarting(true);
    setIsRunning(false);
    setRuntimePanel("terminal");
    setRuntimeOutput("");
    setiframeUrl(null);
    shouldFollowRuntimeOutput.current = true;
    runtimePanelRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });

    try {
      if (runProcess) runProcess.kill();
      setrunProcess(null);

      await webContainer.mount(fileTree);

      const installProcess = await webContainer.spawn("npm", ["install"]);
      pipeProcessOutput(installProcess);
      const installExitCode = await installProcess.exit;
      if (installExitCode !== 0) {
        throw new Error(`Dependency installation failed with exit code ${installExitCode}.`);
      }

      const process = await webContainer.spawn("npm", ["start"]);
      setrunProcess(process);
      setIsStarting(false);
      setIsRunning(true);
      pipeProcessOutput(process);
      process.exit.then((exitCode) => {
        if (exitCode !== 0) {
          appendRuntimeOutput(`\nProcess exited with code ${exitCode}.\n`);
        }
        setrunProcess((current) => (current === process ? null : current));
        setIsRunning(false);
      }).catch((error) => {
        console.error("Could not read the process exit status:", error);
        toast.error("Could not determine whether the application stopped cleanly.");
        setrunProcess((current) => (current === process ? null : current));
        setIsRunning(false);
      });
    } catch (error) {
      console.error("Could not run project:", error);
      appendRuntimeOutput(`\n${error.message || "Project could not be started."}\n`);
      toast.error(error.message || "Project could not be started.");
      setIsStarting(false);
      setIsRunning(false);
    }
  };

  const getFilteredMentions = () => {
    const allMentions = [
      { id: "ai", name: "ai", email: "ai@assistant.com" },
      ...(project.users || []).map((user) => ({
        id: user._id,
        name: user.email.split("@")[0],
        email: user.email,
      })),
    ];

    return allMentions.filter((mention) =>
      mention.name.toLowerCase().includes(mentionFilter.toLowerCase()),
    );
  };

  const handleTextareaChange = (e) => {
    setMessages(e.target.value);
    const cursorPos = e.target.selectionStart;
    setCursorPosition(cursorPos);

    const beforeCursor = e.target.value.substring(0, cursorPos);
    const lastAtIndex = beforeCursor.lastIndexOf("@");

    if (lastAtIndex !== -1) {
      const filterText = beforeCursor.substring(lastAtIndex + 1);
      setMentionFilter(filterText);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }

    // Auto-resize textarea
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
      setShowMentions(false);
    }
  };

  const getFileIcon = (filename) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    const iconMap = {
      js: "ri-javascript-line",
      jsx: "ri-reactjs-line",
      ts: "ri-code-s-slash-line",
      tsx: "ri-reactjs-line",
      css: "ri-css3-line",
      html: "ri-html5-line",
      json: "ri-braces-line",
      md: "ri-markdown-line",
      py: "ri-terminal-line",
    };
    return iconMap[ext] || "ri-file-code-line";
  };

  // Non-JS language file extensions to detect non-JS projects
  const nonJsExtensions = [
    ".py",
    ".go",
    ".java",
    ".rs",
    ".rb",
    ".php",
    ".cpp",
    ".c",
    ".cs",
    ".swift",
    ".kt",
    ".dart",
    ".scala",
    ".zig",
    ".lua",
    ".r",
    ".pl",
    ".ex",
    ".exs",
    ".hs",
    ".ml",
    ".ts",
  ];
  const webContainerFiles = ["server.js", "package.json"];

  // Get files to display in explorer (hide server.js/package.json for non-JS projects)
  const getDisplayFiles = () => {
    const allFiles = Object.keys(fileTree || {});
    const hasNonJsFiles = allFiles.some((f) =>
      nonJsExtensions.some((ext) => f.endsWith(ext)),
    );
    // Only hide server.js/package.json if there are non-JS language files present
    // This means for pure Node.js/Express projects, they'll still be visible
    if (hasNonJsFiles) {
      return allFiles.filter((f) => !webContainerFiles.includes(f));
    }
    return allFiles;
  };

  const displayFiles = getDisplayFiles();
  const fileCount = displayFiles.length;

  const allowedExtensions = [
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".html",
    ".css",
    ".scss",
    ".json",
    ".md",
    ".txt",
  ];

  const notifyError = (msg) => toast.error(msg);

  const notifySuccess = (msg) => toast.success(msg);
  const notifyWarning = (msg) => toast.warning(msg);

  const setContentBasedOnExtension = (extension) => {
    let defaultContent = "";

    switch (extension) {
      case ".html":
        defaultContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Document</title>
</head>
<body>

</body>
</html>`;
        break;

      case ".css":
        defaultContent = `body {
  margin: 0;
  padding: 0;
}`;
        break;

      case ".js":
        defaultContent = `console.log("Hello World");`;
        break;

      case ".jsx":
        defaultContent = `export default function Component() {
  return (
    <div>
      Component
    </div>
  );
}`;
        break;

      case ".json":
        defaultContent = `{
  
}`;
        break;

      case ".md":
        defaultContent = `# New File`;
        break;

      default:
        defaultContent = "";
    }

    return defaultContent;
  };

  const createNewFile = () => {
    const fileName = newFile.trim();

    // Empty check
    if (!fileName) {
      notifyError("File name is required");
      return;
    }

    // Invalid characters check
    const invalidChars = /[\\/:*?"<>|]/;

    if (invalidChars.test(fileName)) {
      notifyError("File name contains invalid characters");
      return;
    }

    // Extension check
    if (!fileName.includes(".")) {
      notifyError("File extension is required (e.g. .js, .html)");
      return;
    }

    // Extract extension
    const extension = fileName.slice(fileName.lastIndexOf(".")).toLowerCase();

    // Allowed extension validation
    if (!allowedExtensions.includes(extension)) {
      notifyWarning(`Unsupported file type: ${extension}`);
      return;
    }

    // Duplicate file check
    if (fileTree[fileName]) {
      notifyWarning("File already exists");
      return;
    }

    const defaultContent = setContentBasedOnExtension(extension);

    const updatedFileTree = {
      ...fileTree,
      [fileName]: {
        file: {
          contents: defaultContent,
        },
      },
    };

    setfileTree(updatedFileTree);
    setopenFiles((prev) => [...new Set([...prev, fileName])]);
    setcurrentFile(fileName);

    // Persist to backend
    saveFileTree(updatedFileTree);
    notifySuccess(`Created ${fileName}`);

    // Reset UI
    setNewFile("");
    setShowNewFileInput(false);
  };

  const deleteFile = (fileName) => {
    const updatedFileTree = { ...fileTree };
    delete updatedFileTree[fileName];
    setfileTree(updatedFileTree);

    // Remove from open files
    setopenFiles((prev) => prev.filter((f) => f !== fileName));

    // If we deleted the current file, switch to another or null
    if (currentFile === fileName) {
      const remaining = Object.keys(updatedFileTree);
      setcurrentFile(remaining.length > 0 ? remaining[0] : null);
    }

    saveFileTree(updatedFileTree);
    notifySuccess(`Deleted ${fileName}`);
  };

  const handleSaveCurrentFile = () => {
    if (!currentFile || !fileTree[currentFile]) return;
    saveFileTree(fileTree);
    notifySuccess(`Saved ${currentFile}`);
  };

  return (
    <main className="proj-main">
      <header className="proj-workspace-header">
        <button className="proj-back-button" onClick={() => navigate("/home")} title="Back to projects">
          <ArrowLeft size={16} />
          <span>Projects</span>
        </button>
        <span className="proj-header-divider" />
        <div className="proj-workspace-title">
          <strong>{project.name || "Project workspace"}</strong>
          <span>{fileCount} files</span>
        </div>
        <div className="proj-workspace-actions">
          <div className="proj-header-members" aria-label={`${project.users?.length || 0} workspace members`}>
            {(project.users || []).slice(0, 3).map((member, index) => (
              <span key={member._id || member.email || index} title={member.email || "Workspace member"}>
                {(member.email || "?").charAt(0).toUpperCase()}
              </span>
            ))}
          </div>
          <button className="proj-share-button" onClick={() => setShowUserModal(true)}>
            <UserPlus size={15} /> <span>Share</span>
          </button>
        </div>
      </header>

      {/* Ambient background effects */}
      <div className="proj-bg-orb proj-bg-orb-1" />
      <div className="proj-bg-orb proj-bg-orb-2" />
      <div className="proj-bg-orb proj-bg-orb-3" />

      {/* ========== LEFT: Chat Panel ========== */}
      <section className="proj-chat-panel">
        {/* Chat Header */}
        <div className="proj-chat-header">
          <div className="proj-chat-header-left">
            <div className="proj-chat-logo">
              <Brain size={16} />
            </div>
            <div className="proj-chat-header-info">
              <span className="proj-chat-project-name">
                {project.name || "Project"}
              </span>
              <span className="proj-chat-member-count">
                {project.users?.length || 0} member
                {project.users?.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
          <div className="proj-chat-header-actions">
            <motion.button
              className="proj-header-btn"
              onClick={() => setShowUserModal(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Add collaborator"
            >
              <UserPlus size={15} />
            </motion.button>
            <motion.button
              className="proj-header-btn"
              onClick={() => setisSidePanelOpen(!isSidePanelOpen)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="View collaborators"
            >
              <Users size={15} />
            </motion.button>
          </div>
        </div>

        {/* Toggle Tabs */}
        <div className="proj-tab-bar">
          <button
            className={`proj-tab ${activeTab === "edit" ? "proj-tab-active" : ""}`}
            onClick={() => setActiveTab("edit")}
          >
            <Pencil size={13} />
            <span>Edit</span>
          </button>
          <button
            className={`proj-tab ${activeTab === "prompt" ? "proj-tab-active" : ""}`}
            onClick={() => setActiveTab("prompt")}
          >
            <Zap size={13} />
            <span>Prompt</span>
          </button>
        </div>

        {/* Chat Messages */}
        <div ref={messageBox} className="proj-chat-messages message-box">
          {chatMessages.length === 0 && (
            <div className="proj-chat-empty">
              <div className="proj-chat-empty-icon">
                <MessageSquare size={32} />
              </div>
              <p className="proj-chat-empty-title">Start a conversation</p>
              <p className="proj-chat-empty-sub">
                Describe what you want to build or change
              </p>
            </div>
          )}

          {chatMessages.map((messageObject, index) => {
            const isAi =
              typeof messageObject.sender === "object"
                ? messageObject.sender?._id === "ai"
                : messageObject.sender === "ai";
            const senderName = isAi
              ? "ai"
              : typeof messageObject.sender === "string"
                ? messageObject.sender.split("@")[0]
                : messageObject.sender?.email?.split("@")[0] || "Unknown";

            const senderEmail =
              typeof messageObject.sender === "object"
                ? messageObject.sender?.email
                : messageObject.sender;
            const isOutgoing = senderEmail === user.email && !isAi;

            return (
              <motion.div
                key={index}
                className={`proj-msg ${isOutgoing ? "proj-msg-out" : "proj-msg-in"}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="proj-msg-sender">
                  {isAi ? (
                    <>
                      <Bot size={13} className="proj-msg-sender-icon" />
                      <span>AI Assistant</span>
                    </>
                  ) : (
                    <>
                      <div className="proj-msg-avatar">
                        {senderName.charAt(0).toUpperCase()}
                      </div>
                      <span>{senderName}</span>
                    </>
                  )}
                </div>
                {isAi ? (
                  WriteAiMessage(messageObject.messages)
                ) : (
                  <p className="proj-msg-text">{messageObject.messages}</p>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Chat Input Area */}
        <div className="proj-chat-input-area">
          {/* Mentions dropdown */}
          <AnimatePresence>
            {showMentions && (
              <motion.div
                className="proj-mention-dropdown"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                {getFilteredMentions().map((mention) => (
                  <div
                    key={mention.id}
                    className="proj-mention-item"
                    onClick={() => {
                      const beforeCursor = messages.substring(
                        0,
                        cursorPosition,
                      );
                      const afterCursor = messages.substring(cursorPosition);
                      const lastAtIndex = beforeCursor.lastIndexOf("@");
                      const newMessage =
                        beforeCursor.substring(0, lastAtIndex) +
                        `@${mention.name} ` +
                        afterCursor;
                      setMessages(newMessage);
                      setShowMentions(false);
                    }}
                  >
                    {mention.id === "ai" ? (
                      <div className="proj-mention-icon proj-mention-icon-ai">
                        <Bot size={14} />
                      </div>
                    ) : (
                      <div className="proj-mention-icon">
                        <span>{mention.name.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                    <div className="proj-mention-info">
                      <span className="proj-mention-name">{mention.name}</span>
                      <span className="proj-mention-email">
                        {mention.email}
                      </span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="proj-input-wrapper">
            <textarea
              ref={textareaRef}
              value={messages}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder={activeTab === "edit" ? "Describe a code change and mention @ai…" : "Ask a question or mention @ai…"}
              rows={1}
            />
            <div className="proj-input-actions">
              <span className="proj-input-hint">Mention @ai to get help from the project assistant</span>
              <motion.button
                className="proj-send-btn"
                onClick={() => {
                  send();
                  setShowMentions(false);
                }}
                title="Send message"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                <Send size={15} />
              </motion.button>
            </div>
          </div>
        </div>

        {/* ===== Side Panel (Collaborators) ===== */}
        <AnimatePresence>
          {isSidePanelOpen && (
            <motion.div
              className="proj-side-panel"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <div className="proj-side-header">
                <h2>
                  <Users size={18} />
                  <span>Collaborators</span>
                </h2>
                <button
                  className="proj-side-close"
                  onClick={() => setisSidePanelOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="proj-side-list">
                {project.users &&
                  project.users.length > 0 &&
                  project.users.map((u) => (
                    <motion.div
                      key={u._id}
                      className="proj-collab-item"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="proj-collab-avatar">
                        {u.email?.charAt(0).toUpperCase()}
                      </div>
                      <div className="proj-collab-info">
                        <span className="proj-collab-name">
                          {u.email?.split("@")[0]}
                        </span>
                        <span className="proj-collab-email">{u.email}</span>
                      </div>
                      <div className="proj-collab-status" />
                    </motion.div>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ========== RIGHT: Code Editor + Output ========== */}
      <section className="proj-right-panel">
        {/* File Explorer */}
        <div className="proj-explorer">
          <div className="proj-explorer-header">
            <FolderOpen size={13} />
            <span>Explorer</span>
            <span className="proj-explorer-count">{fileCount}</span>
            <motion.button
              className="proj-explorer-add-btn"
              onClick={() => setShowNewFileInput(!showNewFileInput)}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              title="Create new file"
            >
              <FilePlus size={14} />
            </motion.button>
          </div>

          {/* New File Input */}
          <AnimatePresence>
            {showNewFileInput && (
              <motion.div
                className="proj-new-file-input"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="proj-new-file-row">
                  <FileCode2 size={13} className="proj-new-file-icon" />
                  <input
                    type="text"
                    value={newFile}
                    onChange={(e) => setNewFile(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") createNewFile();
                      if (e.key === "Escape") {
                        setShowNewFileInput(false);
                        setNewFile("");
                      }
                    }}
                    placeholder="filename.ext"
                    autoFocus
                    className="proj-new-file-text"
                  />
                  <motion.button
                    className="proj-new-file-confirm"
                    onClick={createNewFile}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Create file"
                  >
                    <Check size={14} />
                  </motion.button>
                  <motion.button
                    className="proj-new-file-cancel"
                    onClick={() => {
                      setShowNewFileInput(false);
                      setNewFile("");
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Cancel"
                  >
                    <X size={14} />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="proj-explorer-files">
            {displayFiles.map((file) => (
              <div
                key={file}
                className={`proj-file-item ${currentFile === file ? "proj-file-active" : ""}`}
              >
                <button
                  className="proj-file-item-btn"
                  onClick={() => {
                    setcurrentFile(file);
                    setopenFiles([...new Set([...openFiles, file])]);
                  }}
                >
                  <i className={getFileIcon(file)} />
                  <span>{file}</span>
                </button>
                <motion.button
                  className="proj-file-delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFile(file);
                  }}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  title={`Delete ${file}`}
                >
                  <Trash2 size={12} />
                </motion.button>
              </div>
            ))}
          </div>
        </div>

        <div
          ref={editorWorkspaceRef}
          className={`proj-editor-workspace${runtimePanel === "terminal" ? " proj-terminal-open" : ""}`}
        >
        {/* Code Editor Container */}
        <div className="proj-editor-container">
          {/* File Tabs Bar */}
          <div className="proj-tabs-bar">
            <div className="proj-tabs">
              {openFiles
                .filter((f) => {
                  const allFiles = Object.keys(fileTree || {});
                  const hasNonJsFiles = allFiles.some((fn) =>
                    nonJsExtensions.some((ext) => fn.endsWith(ext)),
                  );
                  return hasNonJsFiles ? !webContainerFiles.includes(f) : true;
                })
                .map((file) => (
                  <button
                    key={file}
                    onClick={() => setcurrentFile(file)}
                    className={`proj-file-tab ${currentFile === file ? "proj-file-tab-active" : ""}`}
                  >
                    <span className="proj-tab-dot" />
                    {file}
                  </button>
                ))}
            </div>

            <div className="proj-tabs-actions">
              <motion.button
                onClick={handleSaveCurrentFile}
                className="proj-save-btn"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                title="Save current file (Ctrl+S)"
              >
                <Save size={14} />
                <span>Save</span>
              </motion.button>
              <motion.button
                onClick={runProject}
                className="proj-run-btn"
                disabled={isStarting || isRunning}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                {isStarting ? <LoaderCircle size={14} /> : <Play size={14} fill="currentColor" />}
                <span>{isStarting ? "Starting…" : "Run"}</span>
              </motion.button>
            </div>
          </div>

          {/* File Path Breadcrumb */}
          {currentFile && (
            <div className="proj-breadcrumb">
              <FolderOpen size={12} />
              <ChevronRight size={10} />
              <span>{currentFile}</span>
            </div>
          )}

          {/* Code Content */}
          <div className="proj-code-area">
            {fileTree && currentFile && fileTree[currentFile] ? (
              <pre>
                <code
                  className="hljs"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const updatedContent = e.target.innerText;
                    const ft = {
                      ...fileTree,
                      [currentFile]: {
                        file: {
                          contents: updatedContent,
                        },
                      },
                    };
                    setfileTree(ft);
                    saveFileTree(ft);
                  }}
                  dangerouslySetInnerHTML={{
                    __html: hljs.highlightAuto(
                      fileTree[currentFile].file.contents,
                    ).value,
                  }}
                  style={{
                    whiteSpace: "pre-wrap",
                    paddingBottom: "25rem",
                    counterSet: "line-numbering",
                  }}
                />
              </pre>
            ) : (
              <div className="proj-code-empty">
                <div className="proj-code-empty-icon">
                  <Code2 size={40} />
                </div>
                <p>Select a file to view code</p>
              </div>
            )}
          </div>
        </div>

        <section
          ref={runtimePanelRef}
          className={`proj-bottom-panel${runtimePanel === "terminal" ? " proj-terminal-overlay" : ""}`}
          style={
            runtimePanel === "terminal"
              ? {
                  transform: `translate(${terminalPosition.x}px, calc(-50% + ${terminalPosition.y}px))`,
                }
              : undefined
          }
          aria-label="Runtime panel"
        >
          <div className="proj-bottom-toolbar">
            <div className="proj-bottom-tabs">
              <button
                className={runtimePanel === "preview" ? "proj-bottom-tab-active" : ""}
                onClick={() => setRuntimePanel("preview")}
              >
                <Eye size={14} /> Preview
              </button>
              <button
                className={runtimePanel === "terminal" ? "proj-bottom-tab-active" : ""}
                onClick={() => setRuntimePanel("terminal")}
              >
                <Terminal size={14} /> Terminal
              </button>
            </div>
            {runtimePanel === "terminal" && (
              <button
                type="button"
                className="proj-terminal-drag-handle"
                onPointerDown={startTerminalDrag}
                onPointerMove={moveTerminalDrag}
                onPointerUp={stopTerminalDrag}
                onPointerCancel={stopTerminalDrag}
                onKeyDown={handleTerminalDragKeyDown}
                title="Drag to move terminal; use arrow keys when focused"
                aria-label="Move terminal window"
              >
                <GripVertical size={14} />
              </button>
            )}
            <div className="proj-bottom-actions">
              {runtimePanel === "terminal" && (
                <>
                  <button
                    className="proj-terminal-scroll-button"
                    onClick={() => scrollRuntimeOutput("top")}
                    disabled={!runtimeOutput}
                    title="Scroll terminal to top"
                    aria-label="Scroll terminal to top"
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    className="proj-terminal-scroll-button"
                    onClick={() => scrollRuntimeOutput("bottom")}
                    disabled={!runtimeOutput}
                    title="Scroll terminal to bottom"
                    aria-label="Scroll terminal to bottom"
                  >
                    <ChevronDown size={14} />
                  </button>
                  <button
                    onClick={() => setRuntimePanel("preview")}
                    title="Close terminal overlay"
                    aria-label="Close terminal overlay"
                  >
                    <X size={14} />
                  </button>
                </>
              )}
              <button
                onClick={() => setPreviewVersion((version) => version + 1)}
                disabled={!iframeUrl}
                title="Refresh preview"
                aria-label="Refresh preview"
              >
                <RefreshCw size={14} />
              </button>
              <a
                href={iframeUrl || undefined}
                target="_blank"
                rel="noreferrer"
                aria-disabled={!iframeUrl}
                className={!iframeUrl ? "proj-bottom-action-disabled" : ""}
                title="Open preview in a new tab"
              >
                <ExternalLink size={14} />
              </a>
              <button onClick={stopProject} disabled={!runProcess} title="Stop application">
                <Square size={13} /> Stop
              </button>
            </div>
          </div>
          {runtimePanel === "terminal" ? (
            <pre
              ref={runtimeOutputRef}
              className="proj-runtime-output"
              tabIndex={0}
              aria-label="Terminal output"
              onScroll={(event) => {
                const output = event.currentTarget;
                shouldFollowRuntimeOutput.current =
                  output.scrollHeight - output.scrollTop - output.clientHeight < 16;
              }}
              aria-live="polite"
            >
              {runtimeOutput || (isStarting ? "Installing dependencies…" : "Run the project to see terminal output.")}
            </pre>
          ) : iframeUrl && webContainer ? (
            <div className="proj-preview-frame">
              <div className="proj-preview-address">
                <Globe size={13} />
                <span>{iframeUrl}</span>
              </div>
              <iframe
                key={`${iframeUrl}-${previewVersion}`}
                title={`${project.name || "Project"} live preview`}
                src={iframeUrl}
                className="proj-preview-iframe"
              />
            </div>
          ) : (
            <div className="proj-preview-empty">
              <Globe size={18} />
              <span>{isStarting ? "Starting your application…" : "Run your project to see a live preview."}</span>
            </div>
          )}
        </section>
        </div>
      </section>

      {/* ========== User Select Modal ========== */}
      <AnimatePresence>
        {showUserModal && (
          <motion.div
            className="proj-modal-overlay"
            onClick={() => setShowUserModal(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="proj-modal-card"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
            >
              <div className="proj-modal-glow" />
              <div className="proj-modal-content">
                <div className="proj-modal-header">
                  <div className="proj-modal-header-left">
                    <div className="proj-modal-icon">
                      <UserPlus size={18} />
                    </div>
                    <div>
                      <h3>Add Collaborators</h3>
                      <p>Invite team members to this project</p>
                    </div>
                  </div>
                  <button
                    className="proj-modal-close"
                    onClick={() => setShowUserModal(false)}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="proj-modal-list">
                  {users &&
                    users.length > 0 &&
                    users.map((u) => (
                      <motion.div
                        key={u._id}
                        onClick={() => handleUserSelect(u._id)}
                        className={`proj-modal-user ${
                          Array.from(selectedUsers).includes(u._id)
                            ? "proj-modal-user-selected"
                            : ""
                        }`}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="proj-modal-user-avatar">
                          {u.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="proj-modal-user-info">
                          <span className="proj-modal-user-name">
                            {u.email?.split("@")[0]}
                          </span>
                          <span className="proj-modal-user-email">
                            {u.email}
                          </span>
                        </div>
                        <div
                          className={`proj-modal-check ${
                            Array.from(selectedUsers).includes(u._id)
                              ? "proj-modal-check-active"
                              : ""
                          }`}
                        >
                          {Array.from(selectedUsers).includes(u._id) && (
                            <i className="ri-check-line" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                </div>

                <div className="proj-modal-footer">
                  <button
                    className="proj-modal-btn-cancel"
                    onClick={() => setShowUserModal(false)}
                  >
                    Cancel
                  </button>
                  <motion.button
                    className="proj-modal-btn-confirm"
                    onClick={() => {
                      addCollaborators();
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <UserPlus size={14} />
                    <span>Add Selected</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer
        position="bottom-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
        toastStyle={{
          background: "#ffffff",
          border: "1px solid #e2e7ed",
          borderRadius: "8px",
          color: "#354357",
          fontFamily: "Inter, Segoe UI, sans-serif",
          fontSize: "12px",
        }}
      />
    </main>
  );
};

export default Project;
