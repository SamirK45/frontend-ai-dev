import {
  ArrowRight,
  Bot,
  Check,
  Code2,
  FileCode2,
  FolderTree,
  Sparkles,
} from "lucide-react";

const WorkspacePreview = () => (
  <div className="marketing-preview" aria-label="Illustration of the development workspace">
    <div className="marketing-preview-topbar">
      <div className="marketing-window-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="marketing-preview-project">
        <Code2 size={14} />
        <span>starter-project</span>
      </div>
      <span className="marketing-preview-status">
        <span /> Ready
      </span>
    </div>

    <div className="marketing-preview-body">
      <aside className="marketing-preview-files" aria-label="Example project files">
        <div className="marketing-preview-label">EXPLORER</div>
        <div className="marketing-preview-folder"><FolderTree size={13} /> src</div>
        <div className="marketing-preview-file is-active"><FileCode2 size={13} /> App.jsx</div>
        <div className="marketing-preview-file"><FileCode2 size={13} /> index.css</div>
        <div className="marketing-preview-file"><FileCode2 size={13} /> package.json</div>
      </aside>

      <div className="marketing-preview-editor">
        <div className="marketing-preview-tab"><FileCode2 size={13} /> App.jsx</div>
        <div className="marketing-code" aria-hidden="true">
          <div><span className="marketing-code-line">1</span><span className="code-purple">import</span> <span className="code-green">{"{ Sparkles }"}</span> <span className="code-purple">from</span> <span className="code-yellow">&quot;lucide-react&quot;</span>;</div>
          <div><span className="marketing-code-line">2</span></div>
          <div><span className="marketing-code-line">3</span><span className="code-purple">export default function</span> <span className="code-blue">App</span>() {"{"}</div>
          <div><span className="marketing-code-line">4</span>  <span className="code-purple">return</span> (</div>
          <div><span className="marketing-code-line">5</span>    &lt;<span className="code-blue">main</span>&gt;</div>
          <div><span className="marketing-code-line">6</span>      &lt;<span className="code-blue">Sparkles</span> /&gt;</div>
          <div><span className="marketing-code-line">7</span>      &lt;<span className="code-blue">h1</span>&gt;A good place to build&lt;/<span className="code-blue">h1</span>&gt;</div>
          <div><span className="marketing-code-line">8</span>    &lt;/<span className="code-blue">main</span>&gt;</div>
          <div><span className="marketing-code-line">9</span>  );</div>
          <div><span className="marketing-code-line">10</span>{"}"}</div>
        </div>
        <div className="marketing-preview-terminal">
          <span className="marketing-terminal-label">OUTPUT</span>
          <span className="marketing-terminal-message"><Check size={12} /> Ready to run your project</span>
        </div>
      </div>

      <aside className="marketing-preview-assistant" aria-label="Example AI assistant panel">
        <div className="marketing-assistant-title"><Sparkles size={14} /> AI assistant</div>
        <div className="marketing-assistant-message">
          <span className="marketing-assistant-avatar"><Bot size={14} /></span>
          <p>What would you like to build next?</p>
        </div>
        <div className="marketing-assistant-input">Ask about your project… <ArrowRight size={13} /></div>
      </aside>
    </div>
  </div>
);

export default WorkspacePreview;
