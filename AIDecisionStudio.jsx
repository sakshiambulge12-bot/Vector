
import { useMemo, useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  Target,
  ShieldAlert,
  TrendingUp,
  Lightbulb,
  RefreshCw,
  Save,
  Trash2,
  Clock3,
  CircleCheck,
  AlertTriangle,
  FileText,
  BriefcaseBusiness,
  Gauge,
  ChevronDown
} from "lucide-react";

const HISTORY_KEY = "vector_ai_decision_history";
const PROJECT_KEY = "vector_projects";
const RISK_KEY = "vector_risks";

const readStorage = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const getProjectStatus = (project) =>
  String(project.status || "").toLowerCase();

const getRiskSeverity = (risk) => {
  const score =
    Number(risk.score) ||
    Number(risk.probability || 0) * Number(risk.impact || 0);

  if (score >= 17) return "Critical";
  if (score >= 10) return "High";
  if (score >= 5) return "Medium";
  return "Low";
};

function MetricCard({ icon: Icon, label, value, note, color }) {
  return (
    <div style={styles.metricCard}>
      <div
        style={{
          ...styles.metricIcon,
          color,
          background: `${color}18`
        }}
      >
        <Icon size={21} />
      </div>

      <div style={styles.metricLabel}>{label}</div>
      <div style={styles.metricValue}>{value}</div>
      <div style={styles.metricNote}>{note}</div>
    </div>
  );
}

function InsightCard({
  icon: Icon,
  title,
  description,
  priority,
  color
}) {
  return (
    <div style={styles.insightCard}>
      <div style={styles.insightTop}>
        <div
          style={{
            ...styles.insightIcon,
            color,
            background: `${color}18`
          }}
        >
          <Icon size={19} />
        </div>

        <span
          style={{
            ...styles.priority,
            color,
            borderColor: `${color}55`
          }}
        >
          {priority}
        </span>
      </div>

      <h3 style={styles.insightTitle}>{title}</h3>
      <p style={styles.insightDescription}>{description}</p>
    </div>
  );
}

export default function AIDecisionStudio({ projects = [] }) {
  const [risks, setRisks] = useState(() => readStorage(RISK_KEY));

  const [history, setHistory] = useState(() =>
    readStorage(HISTORY_KEY)
  );

  const [selectedProject, setSelectedProject] =
    useState("All Projects");

  const [decisionQuestion, setDecisionQuestion] = useState("");

  const [decisionResult, setDecisionResult] = useState(null);

  const projectData = useMemo(() => {
    const storedProjects = readStorage(PROJECT_KEY);
    return projects.length ? projects : storedProjects;
  }, [projects]);

  const filteredProjects =
    selectedProject === "All Projects"
      ? projectData
      : projectData.filter(
          (project) => project.name === selectedProject
        );

  const filteredRisks =
    selectedProject === "All Projects"
      ? risks
      : risks.filter((risk) => {
          const project = projectData.find(
            (item) =>
              item.code === risk.project ||
              item.name === risk.project
          );

          return (
            risk.project === selectedProject ||
            project?.name === selectedProject
          );
        });

  const analysis = useMemo(() => {
    const total = filteredProjects.length;

    const delayed = filteredProjects.filter((project) =>
      getProjectStatus(project).includes("delay")
    ).length;

    const atRisk = filteredProjects.filter((project) =>
      getProjectStatus(project).includes("risk")
    ).length;

    const onTrack = filteredProjects.filter((project) =>
      getProjectStatus(project).includes("track")
    ).length;

    const criticalRisks = filteredRisks.filter(
      (risk) => getRiskSeverity(risk) === "Critical"
    ).length;

    const highRisks = filteredRisks.filter(
      (risk) => getRiskSeverity(risk) === "High"
    ).length;

    const openRisks = filteredRisks.filter((risk) => {
      const status = String(risk.status || "").toLowerCase();

      return !["closed", "mitigated"].includes(status);
    }).length;

    const budgets = filteredProjects.reduce(
      (sum, project) =>
        sum + (Number(project.budget) || 0),
      0
    );

    const averageProgress = total
      ? Math.round(
          filteredProjects.reduce(
            (sum, project) =>
              sum + (Number(project.progress) || 0),
            0
          ) / total
        )
      : 0;

    return {
      total,
      delayed,
      atRisk,
      onTrack,
      criticalRisks,
      highRisks,
      openRisks,
      budgets,
      averageProgress
    };
  }, [filteredProjects, filteredRisks]);

  const insights = useMemo(() => {
    const items = [];

    if (analysis.criticalRisks > 0) {
      items.push({
        icon: ShieldAlert,
        title: "Critical risk attention required",
        description:
          `${analysis.criticalRisks} critical risk(s) need immediate review. ` +
          "Confirm ownership, mitigation plans, and escalation requirements.",
        priority: "Critical",
        color: "#ef7777"
      });
    }

    if (analysis.delayed > 0) {
      items.push({
        icon: Clock3,
        title: "Review delayed projects",
        description:
          `${analysis.delayed} project(s) are marked delayed. ` +
          "Review milestone dependencies and agree on recovery actions with project owners.",
        priority: "High",
        color: "#e6b65c"
      });
    }

    if (analysis.atRisk > 0) {
      items.push({
        icon: AlertTriangle,
        title: "Strengthen project monitoring",
        description:
          `${analysis.atRisk} project(s) are marked at risk. ` +
          "Schedule focused status reviews and track corrective actions.",
        priority: "High",
        color: "#e6b65c"
      });
    }

    if (analysis.openRisks > 0) {
      items.push({
        icon: Target,
        title: "Review open risk register",
        description:
          `${analysis.openRisks} risk record(s) remain open or under monitoring. ` +
          "Check that each has an owner and a current mitigation plan.",
        priority: "Medium",
        color: "#a78bfa"
      });
    }

    if (
      analysis.total > 0 &&
      analysis.averageProgress < 40
    ) {
      items.push({
        icon: TrendingUp,
        title: "Review portfolio progress",
        description:
          `Average recorded project progress is ${analysis.averageProgress}%. ` +
          "Validate project updates and identify delivery blockers.",
        priority: "Medium",
        color: "#a78bfa"
      });
    }

    if (items.length === 0) {
      items.push({
        icon: CircleCheck,
        title: "No major warning detected in available data",
        description:
          "The current project and risk records do not trigger the configured warning rules. " +
          "Continue regular reviews and keep records up to date.",
        priority: "Monitor",
        color: "#48c78e"
      });
    }

    return items;
  }, [analysis]);

  const generateDecision = () => {
    const question = decisionQuestion.trim();

    if (!question) return;

    let recommendation;

    if (analysis.criticalRisks > 0) {
      recommendation =
        "Prioritize critical risk reviews before approving additional scope " +
        "or major delivery commitments.";
    } else if (analysis.delayed > 0) {
      recommendation =
        "Prioritize recovery planning for delayed projects. Confirm revised " +
        "milestones and resource dependencies.";
    } else if (analysis.atRisk > 0) {
      recommendation =
        "Review at-risk projects with their owners and agree on measurable " +
        "corrective actions.";
    } else {
      recommendation =
        "Continue planned delivery while maintaining regular risk, budget, " +
        "and milestone reviews.";
    }

    setDecisionResult({
      question,
      recommendation,
      createdAt: new Date().toLocaleString(),
      projectCount: analysis.total,
      riskCount: analysis.openRisks
    });
  };

  const saveDecision = () => {
    if (!decisionResult) return;

    const updated = [
      {
        ...decisionResult,
        id: Date.now()
      },
      ...history
    ];

    setHistory(updated);

    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(updated)
    );
  };

  const deleteDecision = (id) => {
    const updated = history.filter(
      (item) => item.id !== id
    );

    setHistory(updated);

    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(updated)
    );
  };

  const refreshAnalysis = () => {
    setRisks(readStorage(RISK_KEY));
    setDecisionResult(null);
  };

  const formatBudget = (amount) => {
    if (!amount) return "Not recorded";

    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 1
    }).format(amount);
  };

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>
            STRATEGIC INTELLIGENCE
          </div>

          <h1 style={styles.heading}>
            AI Decision Studio
          </h1>

          <p style={styles.subtitle}>
            Turn portfolio information into structured decision support.
          </p>
        </div>

        <button
          style={styles.refreshButton}
          onClick={refreshAnalysis}
        >
          <RefreshCw size={16} />
          Refresh Analysis
        </button>
      </div>

      {/* NOTICE */}

      <div style={styles.notice}>
        <Sparkles size={17} color="#b69aff" />

        <div>
          <strong style={styles.noticeTitle}>
            Decision support preview
          </strong>

          <p style={styles.noticeText}>
            Insights currently use rule-based analysis of your saved
            project and risk records. This is not a connected AI
            model or a prediction.
          </p>
        </div>
      </div>

      {/* PROJECT FILTER */}

      <div style={styles.filterRow}>
        <div>
          <div style={styles.filterLabel}>
            ANALYSIS SCOPE
          </div>

          <div style={styles.filterTitle}>
            Portfolio overview
          </div>
        </div>

        <div style={styles.projectSelectWrap}>
          <BriefcaseBusiness
            size={16}
            color="#a78bfa"
          />

          <select
            value={selectedProject}
            onChange={(e) => {
              setSelectedProject(e.target.value);
              setDecisionResult(null);
            }}
            style={styles.projectSelect}
          >
            <option>All Projects</option>

            {projectData.map((project) => (
              <option
                key={project.code || project.name}
                value={project.name}
              >
                {project.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={15}
            color="#9995ad"
          />
        </div>
      </div>

      {/* METRICS */}

      <div style={styles.metricsGrid}>
        <MetricCard
          icon={BriefcaseBusiness}
          label="Projects Analyzed"
          value={analysis.total}
          note="In selected scope"
          color="#a78bfa"
        />

        <MetricCard
          icon={AlertTriangle}
          label="At-Risk Projects"
          value={analysis.atRisk}
          note={`${analysis.delayed} delayed`}
          color="#e6b65c"
        />

        <MetricCard
          icon={ShieldAlert}
          label="Critical Risks"
          value={analysis.criticalRisks}
          note={`${analysis.openRisks} open risks`}
          color="#ef7777"
        />

        <MetricCard
          icon={Gauge}
          label="Average Progress"
          value={`${analysis.averageProgress}%`}
          note="Based on recorded progress"
          color="#48c78e"
        />
      </div>

      {/* INSIGHTS AND CONTEXT */}

      <div style={styles.mainGrid}>
        <section style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <div style={styles.panelEyebrow}>
                PORTFOLIO REVIEW
              </div>

              <h2 style={styles.panelTitle}>
                Strategic Insights
              </h2>
            </div>

            <div style={styles.aiTag}>
              <Sparkles size={13} />
              Rule-based
            </div>
          </div>

          <div style={styles.insightList}>
            {insights.map((item, index) => (
              <InsightCard
                key={index}
                {...item}
              />
            ))}
          </div>
        </section>

        <section style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <div style={styles.panelEyebrow}>
                PORTFOLIO SNAPSHOT
              </div>

              <h2 style={styles.panelTitle}>
                Decision Context
              </h2>
            </div>

            <Target
              size={19}
              color="#a78bfa"
            />
          </div>

          <div style={styles.contextList}>
            <div style={styles.contextItem}>
              <span>Projects on track</span>
              <strong>{analysis.onTrack}</strong>
            </div>

            <div style={styles.contextItem}>
              <span>Projects at risk</span>
              <strong>{analysis.atRisk}</strong>
            </div>

            <div style={styles.contextItem}>
              <span>Delayed projects</span>
              <strong>{analysis.delayed}</strong>
            </div>

            <div style={styles.contextItem}>
              <span>High-severity risks</span>
              <strong>{analysis.highRisks}</strong>
            </div>

            <div style={styles.contextItem}>
              <span>Recorded budget total</span>
              <strong>{formatBudget(analysis.budgets)}</strong>
            </div>
          </div>

          <div style={styles.contextFootnote}>
            <AlertTriangle size={14} />

            Analysis depends on the accuracy and completeness
            of saved records.
          </div>
        </section>
      </div>

      {/* DECISION ASSISTANT */}

      <section style={styles.decisionPanel}>
        <div style={styles.panelHeader}>
          <div>
            <div style={styles.panelEyebrow}>
              DECISION WORKSPACE
            </div>

            <h2 style={styles.panelTitle}>
              Decision Assistant
            </h2>

            <p style={styles.panelDescription}>
              Enter a management question to receive a structured,
              rule-based recommendation using the current portfolio signals.
            </p>
          </div>

          <div style={styles.largeBrain}>
            <BrainCircuit size={27} />
          </div>
        </div>

        <label style={styles.inputLabel}>
          What decision are you evaluating?
        </label>

        <textarea
          value={decisionQuestion}
          onChange={(e) =>
            setDecisionQuestion(e.target.value)
          }
          placeholder="Example: Which portfolio issues should management prioritize this week?"
          style={styles.questionInput}
          rows={3}
        />

        <button
          style={{
            ...styles.generateButton,
            opacity: decisionQuestion.trim() ? 1 : 0.5
          }}
          onClick={generateDecision}
          disabled={!decisionQuestion.trim()}
        >
          <Sparkles size={16} />
          Generate Decision Brief
        </button>

        {decisionResult && (
          <div style={styles.resultCard}>
            <div style={styles.resultHeader}>
              <div style={styles.resultTitle}>
                <FileText
                  size={17}
                  color="#b69aff"
                />
                Decision Brief
              </div>

              <span style={styles.resultTime}>
                {decisionResult.createdAt}
              </span>
            </div>

            <div style={styles.questionText}>
              <span style={styles.resultLabel}>
                QUESTION
              </span>

              <p>{decisionResult.question}</p>
            </div>

            <div style={styles.recommendationBox}>
              <span style={styles.resultLabel}>
                SUGGESTED ACTION
              </span>

              <p>{decisionResult.recommendation}</p>
            </div>

            <div style={styles.resultFooter}>
              <span>
                Based on {decisionResult.projectCount} project(s)
                and {decisionResult.riskCount} open risk(s).
              </span>

              <button
                style={styles.saveButton}
                onClick={saveDecision}
              >
                <Save size={15} />
                Save Brief
              </button>
            </div>
          </div>
        )}
      </section>

      {/* DECISION HISTORY */}

      <section style={styles.historyPanel}>
        <div style={styles.panelHeader}>
          <div>
            <div style={styles.panelEyebrow}>
              YOUR WORKSPACE
            </div>

            <h2 style={styles.panelTitle}>
              Decision History
            </h2>
          </div>

          <span style={styles.historyCount}>
            {history.length} saved
          </span>
        </div>

        {history.length === 0 ? (
          <div style={styles.emptyHistory}>
            <FileText size={25} />

            <p>No saved decision briefs yet.</p>

            <span>
              Generate and save a decision brief to see it here.
            </span>
          </div>
        ) : (
          <div style={styles.historyList}>
            {history.map((item) => (
              <div
                style={styles.historyItem}
                key={item.id}
              >
                <div style={styles.historyIcon}>
                  <FileText size={17} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong>{item.question}</strong>

                  <p>{item.recommendation}</p>

                  <span>{item.createdAt}</span>
                </div>

                <button
                  style={styles.deleteButton}
                  title="Delete saved brief"
                  onClick={() => deleteDecision(item.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FOOTER */}

      <div style={styles.footerNote}>
        <Lightbulb size={15} />

        Use these insights as decision support, not as a substitute
        for management review or verified project information.
      </div>
    </div>
  );
}

const styles = {
  page: {
    color: "#f0edf8",
    padding: "8px 4px 30px",
    fontFamily: "inherit"
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 18,
    flexWrap: "wrap",
    marginBottom: 24
  },

  eyebrow: {
    color: "#b69aff",
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: 700,
    marginBottom: 8
  },

  heading: {
    fontSize: 29,
    fontWeight: 750,
    margin: "0 0 7px"
  },

  subtitle: {
    color: "#9995ad",
    fontSize: 13,
    margin: 0
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#211d32",
    border: "1px solid #443a60",
    color: "#d8caff",
    borderRadius: 9,
    padding: "10px 14px",
    cursor: "pointer",
    fontSize: 12
  },

  notice: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    background: "#211b34",
    border: "1px solid #49396d",
    borderRadius: 11,
    padding: 15,
    marginBottom: 22
  },

  noticeTitle: {
    fontSize: 13,
    color: "#d9cbff"
  },

  noticeText: {
    color: "#a9a2bd",
    fontSize: 12,
    margin: "5px 0 0",
    lineHeight: 1.6
  },

  filterRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 15,
    flexWrap: "wrap",
    marginBottom: 15
  },

  filterLabel: {
    color: "#858198",
    fontSize: 10,
    letterSpacing: 1.5,
    marginBottom: 5
  },

  filterTitle: {
    fontSize: 15,
    fontWeight: 650
  },

  projectSelectWrap: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#171625",
    border: "1px solid #38334b",
    borderRadius: 8,
    padding: "0 11px"
  },

  projectSelect: {
    background: "transparent",
    color: "#e8e4f2",
    border: 0,
    outline: 0,
    padding: "10px 2px",
    minWidth: 150
  },

  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(185px,1fr))",
    gap: 14,
    marginBottom: 20
  },

  metricCard: {
    background: "#171625",
    border: "1px solid #302c43",
    borderRadius: 12,
    padding: 17
  },

  metricIcon: {
    width: 39,
    height: 39,
    display: "grid",
    placeItems: "center",
    borderRadius: 10,
    marginBottom: 13
  },

  metricLabel: {
    color: "#9995ad",
    fontSize: 11
  },

  metricValue: {
    fontSize: 25,
    fontWeight: 750,
    marginTop: 5
  },

  metricNote: {
    color: "#858198",
    fontSize: 10,
    marginTop: 5
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0,1.5fr) minmax(270px,1fr)",
    gap: 16,
    marginBottom: 18
  },

  panel: {
    background: "#171625",
    border: "1px solid #302c43",
    borderRadius: 13,
    padding: 19,
    minWidth: 0
  },

  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 18
  },

  panelEyebrow: {
    color: "#a78bfa",
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: 700,
    marginBottom: 6
  },

  panelTitle: {
    fontSize: 17,
    fontWeight: 700,
    margin: 0
  },

  aiTag: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    color: "#bba6f8",
    background: "#2b2340",
    border: "1px solid #49396d",
    borderRadius: 20,
    padding: "5px 9px",
    fontSize: 10
  },

  insightList: {
    display: "grid",
    gap: 10
  },

  insightCard: {
    background: "#11101c",
    border: "1px solid #302c43",
    borderRadius: 10,
    padding: 14
  },

  insightTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 11
  },

  insightIcon: {
    width: 34,
    height: 34,
    display: "grid",
    placeItems: "center",
    borderRadius: 9
  },

  priority: {
    fontSize: 9,
    border: "1px solid",
    borderRadius: 20,
    padding: "4px 8px"
  },

  insightTitle: {
    fontSize: 13,
    fontWeight: 650,
    margin: "0 0 6px"
  },

  insightDescription: {
    color: "#a29db1",
    fontSize: 11,
    lineHeight: 1.6,
    margin: 0
  },

  contextList: {
    display: "grid",
    gap: 0
  },

  contextItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    padding: "13px 0",
    borderBottom: "1px solid #2b283a",
    fontSize: 12,
    color: "#aaa5ba"
  },

  contextFootnote: {
    display: "flex",
    gap: 8,
    alignItems: "flex-start",
    color: "#9995ad",
    fontSize: 10,
    lineHeight: 1.5,
    marginTop: 17
  },

  decisionPanel: {
    background: "#171625",
    border: "1px solid #39304f",
    borderRadius: 13,
    padding: 20,
    marginBottom: 18
  },

  panelDescription: {
    color: "#9995ad",
    fontSize: 11,
    lineHeight: 1.6,
    maxWidth: 580,
    margin: "7px 0 0"
  },

  largeBrain: {
    width: 48,
    height: 48,
    display: "grid",
    placeItems: "center",
    color: "#c3aaff",
    background: "#302346",
    border: "1px solid #594477",
    borderRadius: 12
  },

  inputLabel: {
    display: "block",
    color: "#c4bfd2",
    fontSize: 12,
    marginBottom: 8
  },

  questionInput: {
    boxSizing: "border-box",
    width: "100%",
    background: "#11101c",
    color: "#f0edf8",
    border: "1px solid #39334d",
    borderRadius: 9,
    padding: 13,
    outline: 0,
    resize: "vertical",
    fontFamily: "inherit",
    fontSize: 12,
    lineHeight: 1.6
  },

  generateButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    background: "#8064d8",
    color: "#fff",
    border: 0,
    borderRadius: 9,
    padding: "11px 15px",
    marginTop: 12,
    cursor: "pointer",
    fontWeight: 650,
    fontSize: 12
  },

  resultCard: {
    marginTop: 19,
    background: "#11101c",
    border: "1px solid #49396d",
    borderRadius: 11,
    padding: 16
  },

  resultHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 17
  },

  resultTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    fontWeight: 700
  },

  resultTime: {
    color: "#858198",
    fontSize: 10
  },

  resultLabel: {
    color: "#a78bfa",
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.3
  },

  questionText: {
    color: "#e5e0ef",
    fontSize: 12,
    lineHeight: 1.6,
    marginBottom: 15
  },

  recommendationBox: {
    background: "#211b34",
    border: "1px solid #40345d",
    borderRadius: 9,
    padding: 13,
    color: "#e5ddfa",
    fontSize: 12,
    lineHeight: 1.7
  },

  resultFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    color: "#858198",
    fontSize: 10,
    marginTop: 14
  },

  saveButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    background: "#2c2540",
    border: "1px solid #594477",
    color: "#d7c7ff",
    borderRadius: 8,
    padding: "8px 11px",
    cursor: "pointer",
    fontSize: 11
  },

  historyPanel: {
    background: "#171625",
    border: "1px solid #302c43",
    borderRadius: 13,
    padding: 19
  },

  historyCount: {
    color: "#b69aff",
    background: "#2b2340",
    borderRadius: 20,
    padding: "5px 10px",
    fontSize: 10
  },

  emptyHistory: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    color: "#858198",
    padding: "28px 10px",
    gap: 7,
    fontSize: 12
  },

  historyList: {
    display: "grid",
    gap: 0
  },

  historyItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    padding: "14px 0",
    borderBottom: "1px solid #2b283a"
  },

  historyIcon: {
    width: 34,
    height: 34,
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    borderRadius: 9,
    background: "#2b2340",
    color: "#b69aff"
  },

  deleteButton: {
    background: "transparent",
    color: "#ef7777",
    border: "1px solid #49313b",
    borderRadius: 7,
    padding: 7,
    cursor: "pointer"
  },

  footerNote: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "#858198",
    fontSize: 10,
    lineHeight: 1.5,
    marginTop: 17
  }
};
