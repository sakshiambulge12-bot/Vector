import ExecutiveReports from "./ExecutiveReports";
import AIDecisionStudio from "./AIDecisionStudio";
import Governance from "./Governance";
import ResourcePlanning from "./ResourcePlanning";
import { useState } from "react";
import {
  Orbit, LayoutDashboard, Network, Radar, GitBranch,
  SlidersHorizontal, FileText, Sparkles, Search,
  Bell, ArrowUpRight, ShieldAlert, CircleCheck,
  Activity, Target, Layers3, Command, Plus, X,
  CalendarDays, Wallet, UserRound, Trash2,
  AlertTriangle, ClipboardList} from "lucide-react";

import ScenarioLab from "./ScenarioLab";
import "./App.css";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Portfolio Universe", icon: Network },
  { label: "Risk Intelligence", icon: Radar },
  { label: "Scenario Lab", icon: GitBranch },
  { label: "Resource Planning", icon: SlidersHorizontal },
  { label: "Governance", icon: FileText },
  { label: "AI Decision Studio", icon: Sparkles },
  { label: "Executive Reports", icon: FileText }
];
const initialProjects = [
  {
    name: "Digital Transformation",
    code: "PRJ-001",
    progress: 82,
    status: "On Track",
    color: "#58d6ad",
    x: 20, y: 30,
    manager: "Project Manager",
    budget: 500000,
    deadline: "2027-03-15",
    priority: "High"
  },
  {
    name: "AI Analytics Platform",
    code: "PRJ-002",
    progress: 56,
    status: "At Risk",
    color: "#f4b45e",
    x: 72, y: 22,
    manager: "Project Manager",
    budget: 350000,
    deadline: "2027-04-20",
    priority: "High"
  },
  {
    name: "Cloud Migration",
    code: "PRJ-003",
    progress: 35,
    status: "Delayed",
    color: "#ef7184",
    x: 49, y: 76,
    manager: "Project Manager",
    budget: 700000,
    deadline: "2027-05-10",
    priority: "Medium"
  },
  {
    name: "Customer Experience",
    code: "PRJ-004",
    progress: 91,
    status: "On Track",
    color: "#58d6ad",
    x: 84, y: 70,
    manager: "Project Manager",
    budget: 250000,
    deadline: "2027-02-25",
    priority: "Medium"
  },
  {
    name: "Data Modernization",
    code: "PRJ-005",
    progress: 68,
    status: "On Track",
    color: "#58d6ad",
    x: 29, y: 84,
    manager: "Project Manager",
    budget: 400000,
    deadline: "2027-06-01",
    priority: "Low"
  }
];

const nodePositions = [
  { x: 20, y: 30 },
  { x: 72, y: 22 },
  { x: 49, y: 76 },
  { x: 84, y: 70 },
  { x: 29, y: 84 },
  { x: 52, y: 17 },
  { x: 13, y: 62 },
  { x: 88, y: 42 },
  { x: 40, y: 48 },
  { x: 65, y: 88 }
];

const statusColors = {
  "On Track": "#58d6ad",
  "At Risk": "#f4b45e",
  "Delayed": "#ef7184"
};

const initialRisks = [
  {
    id: "RSK-001",
    title: "Resource availability delay",
    project: "AI Analytics Platform",
    category: "Resource",
    probability: 4,
    impact: 4,
    owner: "Project Manager",
    mitigation: "Review resource allocation and identify backup team members.",
    status: "Monitoring"
  },
  {
    id: "RSK-002",
    title: "Cloud migration schedule slippage",
    project: "Cloud Migration",
    category: "Schedule",
    probability: 5,
    impact: 4,
    owner: "Project Manager",
    mitigation: "Review milestones and monitor dependencies weekly.",
    status: "Open"
  },
  {
    id: "RSK-003",
    title: "Budget variation",
    project: "Digital Transformation",
    category: "Financial",
    probability: 2,
    impact: 3,
    owner: "Project Manager",
    mitigation: "Track planned and actual expenditure.",
    status: "Mitigated"
  }
];

// RISK SCORING

function getRiskScore(risk) {
  return Number(risk.probability) * Number(risk.impact);
}

function getRiskSeverity(score) {
  if (score >= 17) return "Critical";
  if (score >= 10) return "High";
  if (score >= 5) return "Medium";
  return "Low";
}

function getSeverityColor(severity) {
  const colors = {
    Critical: "#ef7184",
    High: "#f4a261",
    Medium: "#e9c46a",
    Low: "#58d6ad"
  };

  return colors[severity] || "#aaa7bd";
}

// METRIC CARD

function Metric({ label, value, detail, icon: Icon, tone }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className={`metric-icon ${tone}`}>
          <Icon size={18} />
        </span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-detail">{detail}</div>
    </div>
  );
}

// PORTFOLIO UNIVERSE

function PortfolioUniverse({ projects, onSelectProject }) {
  return (
    <section className="panel universe-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">PORTFOLIO VISUALIZATION</span>
          <h2>Portfolio Universe</h2>
          <p>Explore projects and their strategic connections.</p>
        </div>
        <span className="live-label">
          <span /> LIVE VIEW
        </span>
      </div>

      <div className="universe">
        <div className="universe-glow" />

        <svg className="orbit-lines" viewBox="0 0 600 320">
          <ellipse
            cx="300" cy="160" rx="240" ry="105"
            transform="rotate(-17 300 160)"
          />
          <ellipse
            cx="300" cy="160" rx="180" ry="145"
            transform="rotate(35 300 160)"
          />
          <path d="M120 100 L300 160 L470 70 M300 160 L390 260 M120 100 L200 260 M470 70 L390 260" />
        </svg>

        <div className="universe-center">
          <Orbit size={44} strokeWidth={1.2} />
          <strong>VECTOR</strong>
          <small>PROJECT ECOSYSTEM</small>
        </div>

        {projects.map((project, index) => {
          const position = nodePositions[index % nodePositions.length];

          return (
            <button
              key={project.code}
              type="button"
              className={`project-node node-${index % 5}`}
              style={{
                left: `${project.x ?? position.x}%`,
                top: `${project.y ?? position.y}%`,
                "--node-color": project.color,
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer"
              }}
              onClick={() => onSelectProject(project)}
              title={`View ${project.name}`}
              aria-label={`View details for ${project.name}`}
            >
              <span className="node-dot" />
              <span className="node-tooltip">
                <strong>{project.name}</strong>
                <small>
                  {project.progress}% complete · {project.status}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="universe-legend">
        <span><i className="green-dot" /> On Track</span>
        <span><i className="amber-dot" /> At Risk</span>
        <span><i className="red-dot" /> Delayed</span>
        <span className="project-count">
          {String(projects.length).padStart(2, "0")} PROJECTS CONNECTED
        </span>
      </div>
    </section>
  );
}

// PORTFOLIO UNIVERSE PAGE

function PortfolioUniversePage({ projects, onSelectProject }) {
  const onTrack = projects.filter(
    project => project.status === "On Track"
  ).length;

  const atRisk = projects.filter(
    project => project.status === "At Risk"
  ).length;

  const delayed = projects.filter(
    project => project.status === "Delayed"
  ).length;

  return (
    <>
      <div className="welcome-row">
        <div>
          <span className="eyebrow">VECTOR · STRATEGIC PORTFOLIO</span>
          <h1>Portfolio Universe<span>.</span></h1>
          <p>
            Explore your entire project ecosystem from one connected view.
          </p>
        </div>
      </div>

      <div className="metrics-grid">
        <Metric label="Total Projects"
          value={String(projects.length).padStart(2, "0")}
          detail="Projects in ecosystem"
          icon={Layers3} tone="purple" />
        <Metric label="On Track"
          value={String(onTrack).padStart(2, "0")}
          detail="Healthy project status"
          icon={CircleCheck} tone="green" />
        <Metric label="At Risk"
          value={String(atRisk).padStart(2, "0")}
          detail="Needs monitoring"
          icon={ShieldAlert} tone="amber" />
        <Metric label="Delayed"
          value={String(delayed).padStart(2, "0")}
          detail="Requires attention"
          icon={Activity} tone="blue" />
      </div>

      <PortfolioUniverse
        projects={projects}
        onSelectProject={onSelectProject}
      />

      <section className="panel project-table">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">ECOSYSTEM DIRECTORY</span>
            <h2>Connected Projects</h2>
            <p>Select a project to inspect its details.</p>
          </div>
        </div>

        {projects.map(project => (
          <button
            key={project.code}
            type="button"
            onClick={() => onSelectProject(project)}
            className="project-row"
            style={{
              width: "100%",
              border: "none",
              textAlign: "left",
              cursor: "pointer",
              color: "inherit"
            }}
          >
            <div className="project-info">
              <span
                className="project-status-dot"
                style={{ background: project.color }}
              />
              <div>
                <strong>{project.name}</strong>
                <small>{project.code}</small>
              </div>
            </div>
            <div className="progress-wrap">
              <div className="progress-track">
                <span style={{
                  width: `${project.progress}%`,
                  background: project.color
                }} />
              </div>
              <small>{project.progress}%</small>
            </div>
            <span className="project-status">{project.status}</span>
          </button>
        ))}
      </section>
    </>
  );
}

// RISK PANEL ON OVERVIEW

function RiskPanel({ risks, onNavigate }) {
  const highRisks = risks.filter(risk =>
    ["High", "Critical"].includes(
      getRiskSeverity(getRiskScore(risk))
    ) && risk.status !== "Closed"
  ).length;

  const openRisks = risks.filter(
    risk => risk.status === "Open"
  ).length;

  const averageScore = risks.length
    ? Math.round(
        risks.reduce((sum, risk) => sum + getRiskScore(risk), 0) /
        risks.length
      )
    : 0;

  return (
    <section className="panel risk-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">EARLY WARNING SYSTEM</span>
          <h2>Risk Intelligence</h2>
        </div>
        <Radar size={20} className="muted-icon" />
      </div>

      <div className="risk-score">
        <div className="risk-number">
          {averageScore}<span>/25</span>
        </div>
        <span className="risk-status">AVERAGE RISK SCORE</span>
      </div>

      <div className="risk-meter">
        <span style={{
          width: `${averageScore / 25 * 100}%`
        }} />
      </div>

      <div className="risk-row">
        <span><i className="red-dot" /> High / Critical</span>
        <strong>{String(highRisks).padStart(2, "0")}</strong>
      </div>
      <div className="risk-row">
        <span><i className="amber-dot" /> Open risks</span>
        <strong>{String(openRisks).padStart(2, "0")}</strong>
      </div>
      <div className="risk-row">
        <span><i className="green-dot" /> Total risks</span>
        <strong>{String(risks.length).padStart(2, "0")}</strong>
      </div>

      <button className="text-action" onClick={onNavigate}>
        Explore risk register
        <ArrowUpRight size={15} />
      </button>
    </section>
  );
}

// AI INSIGHTS

function AIInsights() {
  return (
    <section className="panel ai-panel">
      <div className="ai-heading">
        <div className="ai-symbol">
          <Sparkles size={19} />
        </div>
        <div>
          <span className="eyebrow">VECTOR INTELLIGENCE</span>
          <h2>Decision Brief</h2>
        </div>
        <span className="beta-tag">BETA</span>
      </div>

      <p className="ai-intro">
        Your portfolio has areas that may need management attention.
      </p>

      <div className="insight-item">
        <span className="insight-icon amber">
          <ShieldAlert size={17} />
        </span>
        <div>
          <strong>Resource constraint</strong>
          <p>AI Analytics Platform has a potential resource bottleneck.</p>
        </div>
      </div>

      <div className="insight-item">
        <span className="insight-icon green">
          <CircleCheck size={17} />
        </span>
        <div>
          <strong>Delivery progress</strong>
          <p>Digital Transformation is progressing according to its sample baseline.</p>
        </div>
      </div>

      <div className="insight-item">
        <span className="insight-icon purple">
          <Target size={17} />
        </span>
        <div>
          <strong>Suggested action</strong>
          <p>Review the Cloud Migration milestone dependency.</p>
        </div>
      </div>

      <button className="ai-button">
        Open Decision Studio
        <ArrowUpRight size={16} />
      </button>

      <span className="demo-note">DEMO INSIGHTS · SAMPLE DATA</span>
    </section>
  );
}

// PROJECT PULSE

function ProjectPulse({ projects, search }) {
  const filteredProjects = projects.filter(project =>
    `${project.name} ${project.code} ${project.manager}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section className="panel project-table">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">DELIVERY MONITOR</span>
          <h2>Project Pulse</h2>
        </div>
        <span className="eyebrow">LIVE PROJECT LIST</span>
      </div>

      {filteredProjects.length === 0 ? (
        <p className="empty-projects">No matching projects found.</p>
      ) : (
        filteredProjects.map(project => (
          <div className="project-row" key={project.code}>
            <div className="project-info">
              <span className="project-status-dot"
                style={{ background: project.color }} />
              <div>
                <strong>{project.name}</strong>
                <small>{project.code}</small>
              </div>
            </div>
            <div className="progress-wrap">
              <div className="progress-track">
                <span style={{
                  width: `${project.progress}%`,
                  background: project.color
                }} />
              </div>
              <small>{project.progress}%</small>
            </div>
            <span className="project-status">{project.status}</span>
          </div>
        ))
      )}
    </section>
  );
}

// OVERVIEW

function Overview({
  projects, risks, search, onNewProject,
  onSelectProject, onNavigate
}) {
  const total = projects.length;

  const onTrack = projects.filter(
    project => project.status === "On Track"
  ).length;

  const needsAttention = total - onTrack;

  const average = total
    ? projects.reduce(
        (sum, project) => sum + Number(project.progress || 0),
        0
      ) / total
    : 0;

  return (
    <>
      <div className="welcome-row">
        <div>
          <span className="eyebrow">PORTFOLIO OVERVIEW · VECTOR</span>
          <h1>See the bigger picture<span>.</span></h1>
          <p>
            Understand project health. Discover risks. Make better decisions.
          </p>
        </div>
        <button className="create-button" onClick={onNewProject}>
          <Plus size={17} />
          New Project
        </button>
      </div>

      <div className="metrics-grid">
        <Metric label="Total Portfolio"
          value={String(total).padStart(2, "0")}
          detail="Projects in portfolio"
          icon={Layers3} tone="purple" />
        <Metric label="On Track"
          value={String(onTrack).padStart(2, "0")}
          detail={`${total ? Math.round(onTrack / total * 100) : 0}% of portfolio`}
          icon={CircleCheck} tone="green" />
        <Metric label="Needs Attention"
          value={String(needsAttention).padStart(2, "0")}
          detail="At risk or delayed"
          icon={ShieldAlert} tone="amber" />
        <Metric label="Avg. Completion"
          value={`${average.toFixed(1)}%`}
          detail="Across all projects"
          icon={Activity} tone="blue" />
      </div>

      <div className="main-grid">
        <PortfolioUniverse
          projects={projects}
          onSelectProject={onSelectProject}
        />
        <RiskPanel risks={risks} onNavigate={onNavigate} />
      </div>

      <div className="lower-grid">
        <AIInsights />
        <ProjectPulse projects={projects} search={search} />
      </div>
    </>
  );
}

// RISK REGISTER PAGE

function RiskIntelligencePage({
  risks, projects, onAddRisk, onDeleteRisk, onUpdateRisk
}) {
  const [filter, setFilter] = useState("All");

  const filteredRisks = risks.filter(risk => {
    if (filter === "All") return true;
    if (filter === "Open") return risk.status === "Open";
    if (filter === "Monitoring") return risk.status === "Monitoring";
    if (filter === "Mitigated") return risk.status === "Mitigated";
    if (filter === "Closed") return risk.status === "Closed";
    return getRiskSeverity(getRiskScore(risk)) === filter;
  });

  const criticalCount = risks.filter(
    risk => getRiskSeverity(getRiskScore(risk)) === "Critical"
  ).length;

  const highCount = risks.filter(
    risk => getRiskSeverity(getRiskScore(risk)) === "High"
  ).length;

  const openCount = risks.filter(
    risk => risk.status === "Open"
  ).length;

  const averageScore = risks.length
    ? (
        risks.reduce((sum, risk) => sum + getRiskScore(risk), 0) /
        risks.length
      ).toFixed(1)
    : "0.0";

  return (
    <>
      <div className="welcome-row">
        <div>
          <span className="eyebrow">VECTOR · EARLY WARNING SYSTEM</span>
          <h1>Risk Intelligence<span>.</span></h1>
          <p>
            Identify, assess, monitor and manage portfolio risks.
          </p>
        </div>

        <button className="create-button" onClick={onAddRisk}>
          <Plus size={17} />
          Add New Risk
        </button>
      </div>

      <div className="metrics-grid">
        <Metric
          label="Total Risks"
          value={String(risks.length).padStart(2, "0")}
          detail="Recorded risk items"
          icon={ClipboardList}
          tone="purple"
        />
        <Metric
          label="Critical Risks"
          value={String(criticalCount).padStart(2, "0")}
          detail="Highest severity"
          icon={AlertTriangle}
          tone="amber"
        />
        <Metric
          label="High Risks"
          value={String(highCount).padStart(2, "0")}
          detail="Needs priority attention"
          icon={ShieldAlert}
          tone="blue"
        />
        <Metric
          label="Average Score"
          value={`${averageScore}/25`}
          detail={`${openCount} risks currently open`}
          icon={Activity}
          tone="green"
        />
      </div>

      <section className="panel project-table">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">RISK MANAGEMENT</span>
            <h2>Risk Register</h2>
            <p>Review risk exposure and track mitigation progress.</p>
          </div>
        </div>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "9px",
          margin: "20px 0"
        }}>
          {["All", "Critical", "High", "Medium", "Low",
            "Open", "Monitoring", "Mitigated", "Closed"].map(item => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              style={{
                padding: "8px 13px",
                borderRadius: "20px",
                border: filter === item
                  ? "1px solid #9b8cff"
                  : "1px solid #39364f",
                background: filter === item
                  ? "rgba(155,140,255,0.18)"
                  : "transparent",
                color: filter === item ? "#d9d0ff" : "#aaa7bd",
                cursor: "pointer",
                fontSize: "12px"
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredRisks.length === 0 ? (
          <div style={{
            padding: "35px 15px",
            textAlign: "center",
            color: "#aaa7bd"
          }}>
            No risks match this filter.
          </div>
        ) : (
          filteredRisks.map(risk => {
            const score = getRiskScore(risk);
            const severity = getRiskSeverity(score);
            const severityColor = getSeverityColor(severity);

            return (
              <div
                key={risk.id}
                style={{
                  padding: "20px",
                  marginBottom: "13px",
                  border: "1px solid #343448",
                  borderRadius: "13px",
                  background: "rgba(255,255,255,0.015)"
                }}
              >
                <div style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "14px"
                }}>
                  <div style={{ flex: "1 1 230px" }}>
                    <span className="eyebrow">{risk.id} · {risk.category}</span>
                    <h3 style={{ margin: "8px 0", color: "#f5f3ff" }}>
                      {risk.title}
                    </h3>
                    <p style={{
                      color: "#aaa7bd",
                      fontSize: "13px",
                      margin: 0
                    }}>
                      Project: {risk.project}
                    </p>
                  </div>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px"
                  }}>
                    <div style={{
                      textAlign: "center",
                      padding: "8px 13px",
                      borderRadius: "9px",
                      background: `${severityColor}18`,
                      border: `1px solid ${severityColor}55`
                    }}>
                      <strong style={{
                        display: "block",
                        color: severityColor,
                        fontSize: "20px"
                      }}>
                        {score}
                      </strong>
                      <small style={{ color: severityColor }}>
                        {severity}
                      </small>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteRisk(risk.id)}
                      aria-label={`Delete ${risk.title}`}
                      title="Delete risk"
                      style={{
                        border: "1px solid #493442",
                        background: "transparent",
                        color: "#ef7184",
                        borderRadius: "9px",
                        padding: "10px",
                        cursor: "pointer"
                      }}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: "15px",
                  marginTop: "20px"
                }}>
                  <div>
                    <small style={{ color: "#9693ad" }}>Probability</small>
                    <strong style={{ display: "block", marginTop: "5px" }}>
                      {risk.probability}/5
                    </strong>
                  </div>
                  <div>
                    <small style={{ color: "#9693ad" }}>Impact</small>
                    <strong style={{ display: "block", marginTop: "5px" }}>
                      {risk.impact}/5
                    </strong>
                  </div>
                  <div>
                    <small style={{ color: "#9693ad" }}>Risk Owner</small>
                    <strong style={{ display: "block", marginTop: "5px" }}>
                      {risk.owner}
                    </strong>
                  </div>
                  <div>
                    <small style={{ color: "#9693ad" }}>Status</small>
                    <select
                      value={risk.status}
                      onChange={event =>
                        onUpdateRisk(risk.id, event.target.value)
                      }
                      style={{
                        display: "block",
                        marginTop: "5px",
                        padding: "7px",
                        maxWidth: "150px",
                        background: "#171827",
                        color: "#eee",
                        border: "1px solid #39364f",
                        borderRadius: "7px"
                      }}
                    >
                      <option>Open</option>
                      <option>Monitoring</option>
                      <option>Mitigated</option>
                      <option>Closed</option>
                    </select>
                  </div>
                </div>

                <div style={{
                  marginTop: "18px",
                  padding: "13px",
                  background: "rgba(255,255,255,0.025)",
                  borderRadius: "9px"
                }}>
                  <small style={{ color: "#a9a3c1" }}>
                    MITIGATION PLAN
                  </small>
                  <p style={{
                    color: "#d1cede",
                    fontSize: "13px",
                    lineHeight: 1.6,
                    margin: "6px 0 0"
                  }}>
                    {risk.mitigation}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </section>

      <section className="panel" style={{ marginTop: "20px" }}>
        <div className="panel-heading">
          <div>
            <span className="eyebrow">SCORING FRAMEWORK</span>
            <h2>Risk Severity Guide</h2>
            <p>Risk score = Probability × Impact.</p>
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: "12px",
          marginTop: "18px"
        }}>
          {[
            { name: "Low", range: "1–4", color: "#58d6ad" },
            { name: "Medium", range: "5–9", color: "#e9c46a" },
            { name: "High", range: "10–16", color: "#f4a261" },
            { name: "Critical", range: "17–25", color: "#ef7184" }
          ].map(item => (
            <div key={item.name} style={{
              padding: "15px",
              borderRadius: "10px",
              border: `1px solid ${item.color}55`,
              background: `${item.color}12`
            }}>
              <strong style={{ color: item.color }}>{item.name}</strong>
              <p style={{ color: "#c7c2d8", margin: "7px 0 0" }}>
                Score {item.range}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

// ADD RISK MODAL

function AddRiskModal({ projects, onClose, onSave }) {
  const [form, setForm] = useState({
    title: "",
    project: projects[0]?.name || "",
    category: "Operational",
    probability: "3",
    impact: "3",
    owner: "",
    mitigation: "",
    status: "Open"
  });

  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.project ||
      !form.owner.trim() ||
      !form.mitigation.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    onSave(form);
  }

  const fieldStyle = {
    width: "100%",
    padding: "11px 13px",
    marginTop: "7px",
    background: "#171827",
    color: "#f5f3ff",
    border: "1px solid #343448",
    borderRadius: "9px",
    outline: "none",
    fontSize: "14px",
    boxSizing: "border-box"
  };

  const labelStyle = {
    display: "block",
    color: "#b9b6ce",
    fontSize: "13px",
    marginBottom: "15px"
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1400,
        background: "rgba(3,4,15,0.84)",
        backdropFilter: "blur(8px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "18px"
      }}
    >
      <div
        onClick={event => event.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "590px",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#171827",
          border: "1px solid #39364f",
          borderRadius: "18px",
          padding: "26px",
          boxShadow: "0 25px 80px rgba(0,0,0,0.5)"
        }}
      >
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "22px"
        }}>
          <div>
            <span className="eyebrow">RISK MANAGEMENT</span>
            <h2 style={{ color: "#fff", margin: "8px 0 0" }}>
              Add New Risk
            </h2>
            <p style={{ color: "#9693ad", fontSize: "13px" }}>
              Record and assess a portfolio risk.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="icon-button"
            aria-label="Close risk form"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>
            Risk Title *
            <input
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="e.g. Key resource unavailability"
              style={fieldStyle}
            />
          </label>

          <label style={labelStyle}>
            Related Project *
            <select
              name="project"
              value={form.project}
              onChange={updateField}
              style={fieldStyle}
            >
              {projects.map(project => (
                <option key={project.code} value={project.name}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>

          <label style={labelStyle}>
            Risk Category
            <select
              name="category"
              value={form.category}
              onChange={updateField}
              style={fieldStyle}
            >
              <option>Operational</option>
              <option>Financial</option>
              <option>Technical</option>
              <option>Resource</option>
              <option>Schedule</option>
              <option>Security</option>
              <option>External</option>
            </select>
          </label>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "14px"
          }}>
            <label style={labelStyle}>
              Probability (1–5)
              <select
                name="probability"
                value={form.probability}
                onChange={updateField}
                style={fieldStyle}
              >
                <option value="1">1 - Very unlikely</option>
                <option value="2">2 - Unlikely</option>
                <option value="3">3 - Possible</option>
                <option value="4">4 - Likely</option>
                <option value="5">5 - Very likely</option>
              </select>
            </label>

            <label style={labelStyle}>
              Impact (1–5)
              <select
                name="impact"
                value={form.impact}
                onChange={updateField}
                style={fieldStyle}
              >
                <option value="1">1 - Very low</option>
                <option value="2">2 - Low</option>
                <option value="3">3 - Moderate</option>
                <option value="4">4 - High</option>
                <option value="5">5 - Very high</option>
              </select>
            </label>
          </div>

          <label style={labelStyle}>
            Risk Owner *
            <input
              name="owner"
              value={form.owner}
              onChange={updateField}
              placeholder="Person responsible for this risk"
              style={fieldStyle}
            />
          </label>

          <label style={labelStyle}>
            Mitigation Plan *
            <textarea
              name="mitigation"
              value={form.mitigation}
              onChange={updateField}
              placeholder="Describe the action planned to reduce or manage this risk."
              rows={3}
              style={{
                ...fieldStyle,
                resize: "vertical",
                fontFamily: "inherit"
              }}
            />
          </label>

          <label style={labelStyle}>
            Initial Status
            <select
              name="status"
              value={form.status}
              onChange={updateField}
              style={fieldStyle}
            >
              <option>Open</option>
              <option>Monitoring</option>
              <option>Mitigated</option>
              <option>Closed</option>
            </select>
          </label>

          <div style={{
            background: "#222135",
            border: "1px solid #39364f",
            borderRadius: "9px",
            padding: "13px",
            marginBottom: "16px"
          }}>
            <small style={{ color: "#aaa7bd" }}>
              AUTOMATIC RISK SCORE
            </small>
            <h2 style={{
              margin: "5px 0",
              color: getSeverityColor(
                getRiskSeverity(
                  Number(form.probability) * Number(form.impact)
                )
              )
            }}>
              {Number(form.probability) * Number(form.impact)} / 25
              {" · "}
              {getRiskSeverity(
                Number(form.probability) * Number(form.impact)
              )}
            </h2>
            <small style={{ color: "#aaa7bd" }}>
              Calculated using probability × impact.
            </small>
          </div>

          {error && (
            <p style={{ color: "#ff8294", fontSize: "13px" }}>
              {error}
            </p>
          )}

          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px"
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "12px 18px",
                borderRadius: "9px",
                border: "1px solid #444158",
                background: "transparent",
                color: "#c6c2d8",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-button"
              style={{ padding: "12px 18px" }}
            >
              <Plus size={16} />
              Save Risk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// NEW PROJECT MODAL

function NewProjectModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    manager: "",
    budget: "",
    deadline: "",
    priority: "Medium",
    status: "On Track"
  });

  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim() || !form.manager.trim() ||
        !form.budget || !form.deadline) {
      setError("Please complete all fields before saving.");
      return;
    }

    if (Number(form.budget) <= 0) {
      setError("Please enter a budget greater than zero.");
      return;
    }

    onSave(form);
  }

  const fieldStyle = {
    width: "100%",
    padding: "12px 14px",
    marginTop: "7px",
    background: "#171827",
    color: "#f5f3ff",
    border: "1px solid #343448",
    borderRadius: "9px",
    outline: "none",
    fontSize: "14px",
    boxSizing: "border-box"
  };

  const labelStyle = {
    display: "block",
    color: "#b9b6ce",
    fontSize: "13px",
    marginBottom: "15px"
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed",
      inset: 0,
      zIndex: 1000,
      background: "rgba(3, 4, 15, 0.82)",
      backdropFilter: "blur(8px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div onClick={event => event.stopPropagation()} style={{
        width: "100%",
        maxWidth: "560px",
        maxHeight: "90vh",
        overflowY: "auto",
        background: "#171827",
        border: "1px solid #39364f",
        borderRadius: "18px",
        padding: "28px",
        boxShadow: "0 25px 80px rgba(0,0,0,0.5)"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px"
        }}>
          <div>
            <span className="eyebrow">PORTFOLIO MANAGEMENT</span>
            <h2 style={{ color: "#fff", margin: "8px 0 0", fontSize: "23px" }}>
              Create New Project
            </h2>
            <p style={{ color: "#9693ad", fontSize: "13px", marginTop: "6px" }}>
              Add a project to your VECTOR portfolio.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close form"
            style={{
              background: "#272638", border: "none", color: "#fff",
              borderRadius: "9px", padding: "9px", cursor: "pointer"
            }}>
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>
            <span><Layers3 size={14} /> Project Name *</span>
            <input name="name" value={form.name} onChange={updateField}
              placeholder="e.g. Enterprise Automation" style={fieldStyle} />
          </label>

          <label style={labelStyle}>
            <span><UserRound size={14} /> Project Manager *</span>
            <input name="manager" value={form.manager} onChange={updateField}
              placeholder="Enter manager name" style={fieldStyle} />
          </label>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "14px"
          }}>
            <label style={labelStyle}>
              <span><Wallet size={14} /> Budget (₹) *</span>
              <input name="budget" type="number" min="1"
                value={form.budget} onChange={updateField}
                placeholder="500000" style={fieldStyle} />
            </label>

            <label style={labelStyle}>
              <span><CalendarDays size={14} /> Deadline *</span>
              <input name="deadline" type="date"
                value={form.deadline} onChange={updateField}
                style={fieldStyle} />
            </label>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "14px"
          }}>
            <label style={labelStyle}>
              Priority
              <select name="priority" value={form.priority}
                onChange={updateField} style={fieldStyle}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </label>

            <label style={labelStyle}>
              Project Status
              <select name="status" value={form.status}
                onChange={updateField} style={fieldStyle}>
                <option>On Track</option>
                <option>At Risk</option>
                <option>Delayed</option>
              </select>
            </label>
          </div>

          {error && <p style={{ color: "#ff8294", fontSize: "13px" }}>{error}</p>}

          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "12px"
          }}>
            <button type="button" onClick={onClose}
              style={{
                padding: "12px 19px", borderRadius: "9px",
                border: "1px solid #444158", background: "transparent",
                color: "#c6c2d8", cursor: "pointer"
              }}>
              Cancel
            </button>
            <button type="submit" className="create-button"
              style={{ padding: "12px 20px" }}>
              <Plus size={16} /> Save Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// PROJECT DETAILS MODAL

function ProjectDetails({ project, onClose }) {
  if (!project) return null;

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 1200,
      background: "rgba(3,4,15,0.8)",
      backdropFilter: "blur(6px)",
      display: "flex", justifyContent: "center",
      alignItems: "center", padding: "20px"
    }}>
      <div onClick={event => event.stopPropagation()} style={{
        background: "#171827", border: "1px solid #39364f",
        borderRadius: "18px", padding: "28px",
        width: "100%", maxWidth: "480px",
        maxHeight: "90vh", overflowY: "auto",
        color: "#fff", boxShadow: "0 25px 80px rgba(0,0,0,0.5)"
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "center"
        }}>
          <span className="eyebrow">PROJECT DETAILS</span>
          <button type="button" onClick={onClose}
            className="icon-button" aria-label="Close project details">
            <X size={19} />
          </button>
        </div>

        <h2 style={{ marginTop: "18px" }}>{project.name}</h2>
        <p style={{ color: "#aaa7bd" }}>{project.code}</p>

        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: "20px", marginTop: "25px"
        }}>
          <div><small>Project Manager</small><h3>{project.manager || "Not assigned"}</h3></div>
          <div><small>Budget</small><h3>₹{Number(project.budget || 0).toLocaleString("en-IN")}</h3></div>
          <div><small>Deadline</small><h3>{project.deadline || "Not set"}</h3></div>
          <div><small>Priority</small><h3>{project.priority || "Not set"}</h3></div>
          <div><small>Status</small><h3 style={{ color: project.color }}>{project.status}</h3></div>
          <div><small>Completion</small><h3>{project.progress}%</h3></div>
        </div>

        <div style={{
          background: "#29283a", height: "9px",
          borderRadius: "10px", marginTop: "25px",
          overflow: "hidden"
        }}>
          <div style={{
            width: `${project.progress}%`, height: "100%",
            background: project.color, borderRadius: "10px"
          }} />
        </div>

        <button className="create-button" onClick={onClose}
          style={{ marginTop: "25px", width: "100%" }}>
          Close Details
        </button>
      </div>
    </div>
  );
}

// MAIN APP

export default function App() {
  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showRiskModal, setShowRiskModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [notification, setNotification] = useState("");

  // Stores the most recently deleted risk for Undo.
  const [lastDeletedRisk, setLastDeletedRisk] = useState(null);

  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem("vector_projects");
      return saved ? JSON.parse(saved) : initialProjects;
    } catch {
      return initialProjects;
    }
  });

  const [risks, setRisks] = useState(() => {
    try {
      const saved = localStorage.getItem("vector_risks");
      return saved ? JSON.parse(saved) : initialRisks;
    } catch {
      return initialRisks;
    }
  });

  const current = navigation.find(item => item.label === active);
  const CurrentIcon = current?.icon || LayoutDashboard;

  function showMessage(message) {
    setNotification(message);
    window.setTimeout(() => setNotification(""), 3500);
  }

  function saveProject(form) {
    const nextNumber = projects.reduce((max, project) => {
      const number = Number(project.code?.replace("PRJ-", "")) || 0;
      return Math.max(max, number);
    }, 0) + 1;

    const position = nodePositions[projects.length % nodePositions.length];

    const newProject = {
      ...form,
      budget: Number(form.budget),
      code: `PRJ-${String(nextNumber).padStart(3, "0")}`,
      progress: 0,
      color: statusColors[form.status] || "#a78bfa",
      x: position.x,
      y: position.y
    };

    const updatedProjects = [...projects, newProject];
    setProjects(updatedProjects);

    try {
      localStorage.setItem("vector_projects", JSON.stringify(updatedProjects));
    } catch {
      showMessage("Project added, but browser storage could not be updated.");
      return;
    }

    setShowModal(false);
    showMessage(`${newProject.name} added successfully!`);
  }

  function saveRisk(form) {
    const nextNumber = risks.reduce((max, risk) => {
      const number = Number(risk.id?.replace("RSK-", "")) || 0;
      return Math.max(max, number);
    }, 0) + 1;

    const newRisk = {
      ...form,
      id: `RSK-${String(nextNumber).padStart(3, "0")}`,
      probability: Number(form.probability),
      impact: Number(form.impact)
    };

    const updatedRisks = [...risks, newRisk];
    setRisks(updatedRisks);

    try {
      localStorage.setItem("vector_risks", JSON.stringify(updatedRisks));
    } catch {
      showMessage("Risk added, but browser storage could not be updated.");
      return;
    }

    setShowRiskModal(false);
    showMessage(`${newRisk.id} added successfully!`);
  }

  // DELETE RISK

  function deleteRisk(id) {
    const riskToDelete = risks.find(risk => risk.id === id);

    if (!riskToDelete) return;

    setLastDeletedRisk(riskToDelete);

    const updatedRisks = risks.filter(risk => risk.id !== id);
    setRisks(updatedRisks);

    try {
      localStorage.setItem("vector_risks", JSON.stringify(updatedRisks));
      showMessage("Risk deleted. You can undo this action.");
    } catch {
      showMessage("Risk deleted from this session, but storage could not be updated.");
    }
  }

  // UNDO DELETE RISK

  function undoDeleteRisk() {
    if (!lastDeletedRisk) return;

    const alreadyExists = risks.some(
      risk => risk.id === lastDeletedRisk.id
    );

    if (alreadyExists) {
      setLastDeletedRisk(null);
      showMessage("This risk is already in the register.");
      return;
    }

    const restoredRisks = [...risks, lastDeletedRisk];
    setRisks(restoredRisks);

    try {
      localStorage.setItem(
        "vector_risks",
        JSON.stringify(restoredRisks)
      );

      setLastDeletedRisk(null);
      showMessage("Risk restored successfully!");
    } catch {
      showMessage("Risk restored in this session, but storage could not be updated.");
    }
  }

  // UPDATE RISK STATUS

  function updateRiskStatus(id, status) {
    const updatedRisks = risks.map(risk =>
      risk.id === id ? { ...risk, status } : risk
    );

    setRisks(updatedRisks);

    try {
      localStorage.setItem("vector_risks", JSON.stringify(updatedRisks));
      showMessage("Risk status updated.");
    } catch {
      showMessage("Status changed in this session, but storage could not be updated.");
    }
  }

  return (
    <div className="app-shell">

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Orbit size={27} /></div>
          <div>
            <strong>VECTOR</strong>
            <small>ENTERPRISE INTELLIGENCE</small>
          </div>
        </div>

        <div className="search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search projects, risks and decisions..."
          />
          <kbd><Command size={11} /> K</kbd>
        </div>

        <div className="top-actions">
          <button className="icon-button" aria-label="Notifications">
            <Bell size={19} />
          </button>
          <div className="profile">
            <div className="avatar">SA</div>
            <span>Sakshi Ambulge</span>
          </div>
        </div>
      </header>

      <nav className="nav-strip">
        {navigation.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              onClick={() => setActive(item.label)}
              className={`nav-item ${
                active === item.label ? "selected" : ""
              }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <main className="workspace">

        {active === "Overview" ? (
          <Overview
            projects={projects}
            risks={risks}
            search={search}
            onNewProject={() => setShowModal(true)}
            onSelectProject={setSelectedProject}
            onNavigate={() => setActive("Risk Intelligence")}
          />
        ) : active === "Portfolio Universe" ? (
          <PortfolioUniversePage
            projects={projects}
            onSelectProject={setSelectedProject}
          />
        ) : active === "Risk Intelligence" ? (
          <RiskIntelligencePage
            risks={risks}
            projects={projects}
            onAddRisk={() => setShowRiskModal(true)}
            onDeleteRisk={deleteRisk}
            onUpdateRisk={updateRiskStatus}
          />
                ) : active === "Scenario Lab" ? (
          <ScenarioLab projects={projects} />
        ) : active === "Resource Planning" ? (
          <ResourcePlanning projects={projects} />
        ) : active === "Governance" ? (
          <Governance projects={projects} />
       ) : active === "AI Decision Studio" ? (
  <AIDecisionStudio projects={projects} />
) : active === "Executive Reports" ? (
  <ExecutiveReports projects={projects} />
) : (
          <section className="module-placeholder panel">
            <div className="module-icon">
              <CurrentIcon size={34} />
            </div>
            <span className="eyebrow">VECTOR WORKSPACE</span>
            <h1>{active}</h1>
            <p>
              This module is part of our development roadmap.
              We will build its working features in upcoming phases.
            </p>
            <button className="create-button"
              onClick={() => setActive("Overview")}>
              Back to Overview
            </button>
          </section>
        )}

        <footer className="footer">
          <span>
            VECTOR © 2026 · ENTERPRISE PROJECT INTELLIGENCE
          </span>
          <span>
            <span className="online-dot" />
            SYSTEM ONLINE · SAMPLE DATA
          </span>
        </footer>
      </main>

      {showModal && (
        <NewProjectModal
          onClose={() => setShowModal(false)}
          onSave={saveProject}
        />
      )}

      {showRiskModal && (
        <AddRiskModal
          projects={projects}
          onClose={() => setShowRiskModal(false)}
          onSave={saveRisk}
        />
      )}

      {selectedProject && (
        <ProjectDetails
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}

      {/* NOTIFICATION WITH UNDO BUTTON */}

      {notification && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: "25px",
            right: "25px",
            zIndex: 1500,
            background: "#183c35",
            color: "#a5f3d2",
            border: "1px solid #347b66",
            borderRadius: "10px",
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 8px 30px rgba(0,0,0,0.3)"
          }}
        >
          <CircleCheck size={17} />

          <span>{notification}</span>

          {lastDeletedRisk && notification.includes("deleted") && (
            <button
              onClick={undoDeleteRisk}
              style={{
                background: "#a5f3d2",
                color: "#183c35",
                border: "none",
                borderRadius: "7px",
                padding: "7px 12px",
                fontWeight: "700",
                cursor: "pointer"
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}

    </div>
  );
}
