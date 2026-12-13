
import { useEffect, useState } from "react";
import {
  GitBranch,
  Calculator,
  Wallet,
  CalendarDays,
  Users,
  Save,
  RotateCcw,
  Trash2,
  TrendingUp,
  Clock,
  CheckCircle2,
  History,
  AlertCircle
} from "lucide-react";

const STORAGE_KEY = "vector_scenarios";

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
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
  color: "#aaa7bd",
  fontSize: "13px",
  marginBottom: "9px"
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function changeDate(dateString, days) {
  if (!dateString) return "";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  date.setDate(date.getDate() + Number(days));

  return date.toISOString().slice(0, 10);
}

function readSavedScenarios() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function ComparisonCard({ title, before, after, icon: Icon, note }) {
  return (
    <div style={{
      background: "#171827",
      border: "1px solid #343448",
      borderRadius: "13px",
      padding: "19px"
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        marginBottom: "18px"
      }}>
        <span style={{ color: "#b9a5ff" }}>
          <Icon size={19} />
        </span>
        <strong style={{ color: "#f5f3ff" }}>{title}</strong>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px"
      }}>
        <div>
          <small style={{ color: "#9693ad" }}>BEFORE</small>
          <h3 style={{
            color: "#c9c5d9",
            fontSize: "17px",
            margin: "8px 0"
          }}>
            {before}
          </h3>
        </div>

        <div>
          <small style={{ color: "#9693ad" }}>AFTER</small>
          <h3 style={{
            color: "#b9a5ff",
            fontSize: "17px",
            margin: "8px 0"
          }}>
            {after}
          </h3>
        </div>
      </div>

      <div style={{
        marginTop: "12px",
        paddingTop: "12px",
        borderTop: "1px solid #343448",
        color: "#aaa7bd",
        fontSize: "12px"
      }}>
        {note}
      </div>
    </div>
  );
}

export default function ScenarioLab({ projects = [] }) {
  const [selectedProject, setSelectedProject] = useState("");
  const [scenarioName, setScenarioName] = useState("");
  const [budgetChange, setBudgetChange] = useState("0");
  const [timelineChange, setTimelineChange] = useState("0");
  const [resourceChange, setResourceChange] = useState("0");

  const [showComparison, setShowComparison] = useState(false);
  const [scenarios, setScenarios] = useState(readSavedScenarios);
  const [message, setMessage] = useState("");

  const project = projects.find(
    item => String(item.code) === String(selectedProject)
  );

  const budget = Number(project?.budget) || 0;
  const progress = Number(project?.progress) || 0;

  const budgetPercent = Number(budgetChange) || 0;
  const timelineDays = Number(timelineChange) || 0;
  const resourcePercent = Number(resourceChange) || 0;

  const simulatedBudget = budget * (1 + budgetPercent / 100);

  const simulatedDeadline = project?.deadline
    ? changeDate(project.deadline, timelineDays)
    : "";

  const simulatedResource = 100 + resourcePercent;

  const isValidScenario =
    Boolean(project) &&
    scenarioName.trim().length > 0 &&
    Number.isFinite(budgetPercent) &&
    Number.isFinite(timelineDays) &&
    Number.isFinite(resourcePercent) &&
    simulatedBudget >= 0 &&
    simulatedResource >= 0;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
    } catch {
      setMessage("Unable to save scenario history in browser storage.");
    }
  }, [scenarios]);

  function runSimulation() {
    if (!project) {
      setMessage("Please select a project first.");
      return;
    }

    if (!scenarioName.trim()) {
      setMessage("Please enter a scenario name.");
      return;
    }

    if (simulatedBudget < 0 || simulatedResource < 0) {
      setMessage("The simulated budget and resource availability cannot be negative.");
      return;
    }

    setShowComparison(true);
    setMessage("Simulation calculated using your assumptions.");
  }

  function saveScenario() {
    if (!isValidScenario) {
      setMessage("Complete the scenario details before saving.");
      return;
    }

    const newScenario = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: scenarioName.trim(),
      projectCode: project.code,
      projectName: project.name,
      budgetBefore: budget,
      budgetAfter: simulatedBudget,
      budgetChange: budgetPercent,
      deadlineBefore: project.deadline || "",
      deadlineAfter: simulatedDeadline,
      timelineChange: timelineDays,
      resourceChange: resourcePercent,
      resourceBefore: 100,
      resourceAfter: simulatedResource,
      progress: progress,
      createdAt: new Date().toISOString()
    };

    setScenarios(previous => [newScenario, ...previous]);
    setShowComparison(true);
    setMessage("Scenario saved successfully!");
  }

  function deleteScenario(id) {
    setScenarios(previous =>
      previous.filter(item => item.id !== id)
    );
    setMessage("Scenario history entry deleted.");
  }

  function resetSimulation() {
    setSelectedProject("");
    setScenarioName("");
    setBudgetChange("0");
    setTimelineChange("0");
    setResourceChange("0");
    setShowComparison(false);
    setMessage("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "23px" }}>

      {/* PAGE HEADER */}

      <div>
        <span className="eyebrow" style={{
          display: "flex",
          alignItems: "center",
          gap: "8px"
        }}>
          <GitBranch size={15} />
          PORTFOLIO SIMULATION ENGINE
        </span>

        <h1 style={{
          color: "#f5f3ff",
          fontSize: "30px",
          margin: "10px 0"
        }}>
          Scenario Lab
        </h1>

        <p style={{
          color: "#9693ad",
          fontSize: "14px",
          margin: 0
        }}>
          Explore possible project changes before making portfolio decisions.
        </p>
      </div>

      {/* SIMULATION NOTICE */}

      <section style={{
        background: "rgba(143,116,255,0.08)",
        border: "1px solid rgba(143,116,255,0.25)",
        borderRadius: "15px",
        padding: "20px",
        display: "flex",
        gap: "14px",
        alignItems: "flex-start"
      }}>
        <Calculator size={22} color="#b9a5ff" />

        <div>
          <strong style={{ color: "#f5f3ff", fontSize: "14px" }}>
            Assumption-based simulation
          </strong>

          <p style={{
            color: "#aaa7bd",
            fontSize: "13px",
            lineHeight: 1.6,
            margin: "7px 0 0"
          }}>
            These calculations show hypothetical outcomes based on your inputs.
            They are not AI predictions and do not modify your original project data.
          </p>
        </div>
      </section>

      {/* PROJECT SELECTION */}

      <section className="panel" style={{ padding: "22px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "11px",
          marginBottom: "18px"
        }}>
          <GitBranch size={20} color="#b9a5ff" />
          <h2 style={{
            color: "#f5f3ff",
            fontSize: "17px",
            margin: 0
          }}>
            Select Portfolio Project
          </h2>
        </div>

        <label style={labelStyle}>Choose a project</label>

        <select
          value={selectedProject}
          onChange={event => {
            setSelectedProject(event.target.value);
            setShowComparison(false);
            setMessage("");
          }}
          style={inputStyle}
        >
          <option value="">Select a project</option>

          {projects.map((item, index) => (
            <option
              key={item.code ?? index}
              value={String(item.code)}
            >
              {item.name} ({item.code})
            </option>
          ))}
        </select>

        {projects.length === 0 && (
          <p style={{
            color: "#aaa7bd",
            fontSize: "13px",
            marginTop: "13px"
          }}>
            No projects found. Add a project in Portfolio Universe or Overview first.
          </p>
        )}

        {project && (
          <div style={{
            marginTop: "18px",
            padding: "16px",
            background: "#171827",
            border: "1px solid #343448",
            borderRadius: "11px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
            gap: "15px"
          }}>
            <div>
              <small style={{ color: "#9693ad" }}>PROJECT CODE</small>
              <strong style={{
                display: "block",
                color: "#f5f3ff",
                marginTop: "6px"
              }}>
                {project.code}
              </strong>
            </div>

            <div>
              <small style={{ color: "#9693ad" }}>CURRENT BUDGET</small>
              <strong style={{
                display: "block",
                color: "#f5f3ff",
                marginTop: "6px"
              }}>
                {formatCurrency(budget)}
              </strong>
            </div>

            <div>
              <small style={{ color: "#9693ad" }}>COMPLETION</small>
              <strong style={{
                display: "block",
                color: "#f5f3ff",
                marginTop: "6px"
              }}>
                {progress}%
              </strong>
            </div>

            <div>
              <small style={{ color: "#9693ad" }}>CURRENT DEADLINE</small>
              <strong style={{
                display: "block",
                color: "#f5f3ff",
                marginTop: "6px"
              }}>
                {formatDate(project.deadline)}
              </strong>
            </div>
          </div>
        )}
      </section>

      {/* SCENARIO CONFIGURATION */}

      <section className="panel" style={{ padding: "22px" }}>
        <h2 style={{
          color: "#f5f3ff",
          fontSize: "17px",
          margin: "0 0 22px"
        }}>
          Configure Your Scenario
        </h2>

        <label style={labelStyle}>Scenario Name</label>
        <input
          value={scenarioName}
          onChange={event => setScenarioName(event.target.value)}
          placeholder="e.g. Budget Reduction Plan"
          style={{ ...inputStyle, marginBottom: "23px" }}
        />

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "20px"
        }}>
          <div>
            <label style={{
              ...labelStyle,
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <Wallet size={16} color="#b9a5ff" />
              Budget Change (%)
            </label>

            <input
              type="number"
              value={budgetChange}
              onChange={event => {
                setBudgetChange(event.target.value);
                setShowComparison(false);
              }}
              min="-100"
              max="1000"
              style={inputStyle}
            />

            <small style={{
              display: "block",
              color: "#85819d",
              marginTop: "8px"
            }}>
              Negative values reduce budget. Positive values increase it.
            </small>
          </div>

          <div>
            <label style={{
              ...labelStyle,
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <CalendarDays size={16} color="#b9a5ff" />
              Timeline Change (Days)
            </label>

            <input
              type="number"
              value={timelineChange}
              onChange={event => {
                setTimelineChange(event.target.value);
                setShowComparison(false);
              }}
              min="-3650"
              max="3650"
              style={inputStyle}
            />

            <small style={{
              display: "block",
              color: "#85819d",
              marginTop: "8px"
            }}>
              Positive values extend the deadline. Negative values move it earlier.
            </small>
          </div>

          <div>
            <label style={{
              ...labelStyle,
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <Users size={16} color="#b9a5ff" />
              Resource Availability Change (%)
            </label>

            <input
              type="number"
              value={resourceChange}
              onChange={event => {
                setResourceChange(event.target.value);
                setShowComparison(false);
              }}
              min="-100"
              max="1000"
              style={inputStyle}
            />

            <small style={{
              display: "block",
              color: "#85819d",
              marginTop: "8px"
            }}>
              A relative change from the assumed baseline of 100%.
            </small>
          </div>
        </div>

        {project && (
          <div style={{
            marginTop: "22px",
            padding: "15px",
            background: "#171827",
            borderRadius: "10px",
            border: "1px solid #343448"
          }}>
            <small style={{ color: "#9693ad" }}>
              SIMULATED BUDGET
            </small>

            <h2 style={{
              color: "#b9a5ff",
              margin: "8px 0",
              fontSize: "23px"
            }}>
              {formatCurrency(simulatedBudget)}
            </h2>

            <small style={{ color: "#aaa7bd" }}>
              {budgetPercent > 0 ? "+" : ""}
              {budgetPercent}% from current budget
            </small>
          </div>
        )}

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "11px",
          marginTop: "23px"
        }}>
          <button
            type="button"
            onClick={runSimulation}
            disabled={!project}
            className="create-button"
            style={{
              padding: "12px 19px",
              opacity: project ? 1 : 0.5,
              cursor: project ? "pointer" : "not-allowed"
            }}
          >
            <Calculator size={16} />
            Run Simulation
          </button>

          <button
            type="button"
            onClick={saveScenario}
            disabled={!isValidScenario}
            style={{
              padding: "12px 19px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              borderRadius: "9px",
              border: "1px solid #65558f",
              background: "rgba(143,116,255,0.12)",
              color: "#c7b7ff",
              cursor: isValidScenario ? "pointer" : "not-allowed",
              opacity: isValidScenario ? 1 : 0.5
            }}
          >
            <Save size={16} />
            Save Scenario
          </button>

          <button
            type="button"
            onClick={resetSimulation}
            style={{
              padding: "12px 19px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              borderRadius: "9px",
              border: "1px solid #39364f",
              background: "transparent",
              color: "#aaa7bd",
              cursor: "pointer"
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>

        {message && (
          <p style={{
            color: message.includes("Unable") ||
              message.includes("cannot") ||
              message.includes("Please")
              ? "#f4a261"
              : "#58d6ad",
            fontSize: "13px",
            marginTop: "17px"
          }}>
            {message}
          </p>
        )}
      </section>

      {/* BEFORE AND AFTER */}

      {showComparison && project && (
        <section className="panel" style={{ padding: "22px" }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "20px"
          }}>
            <TrendingUp size={21} color="#b9a5ff" />
            <div>
              <span className="eyebrow">SIMULATION RESULTS</span>
              <h2 style={{
                color: "#f5f3ff",
                fontSize: "19px",
                margin: "6px 0 0"
              }}>
                Before & After Comparison
              </h2>
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "14px"
          }}>
            <ComparisonCard
              title="Project Budget"
              icon={Wallet}
              before={formatCurrency(budget)}
              after={formatCurrency(simulatedBudget)}
              note={`${budgetPercent > 0 ? "+" : ""}${budgetPercent}% budget adjustment`}
            />

            <ComparisonCard
              title="Project Deadline"
              icon={Clock}
              before={formatDate(project.deadline)}
              after={formatDate(simulatedDeadline)}
              note={`${timelineDays > 0 ? "+" : ""}${timelineDays} days timeline adjustment`}
            />

            <ComparisonCard
              title="Resource Availability"
              icon={Users}
              before="100%"
              after={`${simulatedResource}%`}
              note={`${resourcePercent > 0 ? "+" : ""}${resourcePercent}% relative change from assumed baseline`}
            />
          </div>

          <div style={{
            marginTop: "19px",
            padding: "15px",
            borderRadius: "10px",
            background: "rgba(88,214,173,0.07)",
            border: "1px solid rgba(88,214,173,0.2)",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}>
            <CheckCircle2 size={18} color="#58d6ad" />
            <span style={{ color: "#bcebd8", fontSize: "13px" }}>
              Scenario calculated. Original project information remains unchanged.
            </span>
          </div>
        </section>
      )}

      {/* SCENARIO HISTORY */}

      <section className="panel" style={{ padding: "22px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "20px"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}>
            <History size={21} color="#b9a5ff" />
            <div>
              <span className="eyebrow">SAVED SIMULATIONS</span>
              <h2 style={{
                color: "#f5f3ff",
                fontSize: "19px",
                margin: "6px 0 0"
              }}>
                Scenario History
              </h2>
            </div>
          </div>

          <span style={{
            color: "#b9a5ff",
            fontSize: "13px"
          }}>
            {scenarios.length} saved
          </span>
        </div>

        {scenarios.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "30px 12px",
            color: "#9693ad"
          }}>
            <AlertCircle size={27} style={{ marginBottom: "10px" }} />
            <p style={{ margin: 0 }}>
              No saved scenarios yet.
            </p>
            <small>
              Configure and save your first simulation to see it here.
            </small>
          </div>
        ) : (
          scenarios.map(item => (
            <div
              key={item.id}
              style={{
                padding: "17px",
                border: "1px solid #343448",
                borderRadius: "11px",
                marginBottom: "12px",
                background: "#171827"
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "12px"
              }}>
                <div>
                  <strong style={{
                    color: "#f5f3ff",
                    fontSize: "15px"
                  }}>
                    {item.name}
                  </strong>

                  <p style={{
                    color: "#aaa7bd",
                    fontSize: "12px",
                    margin: "7px 0"
                  }}>
                    {item.projectName} · {item.projectCode}
                  </p>

                  <small style={{ color: "#85819d" }}>
                    Saved: {new Date(item.createdAt).toLocaleString("en-IN")}
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() => deleteScenario(item.id)}
                  aria-label={`Delete ${item.name}`}
                  title="Delete scenario"
                  style={{
                    background: "transparent",
                    border: "1px solid #493442",
                    color: "#ef7184",
                    borderRadius: "8px",
                    padding: "9px",
                    cursor: "pointer"
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                gap: "12px",
                marginTop: "17px"
              }}>
                <div>
                  <small style={{ color: "#85819d" }}>Budget change</small>
                  <strong style={{
                    display: "block",
                    color: "#b9a5ff",
                    marginTop: "5px"
                  }}>
                    {item.budgetChange > 0 ? "+" : ""}
                    {item.budgetChange}%
                  </strong>
                </div>

                <div>
                  <small style={{ color: "#85819d" }}>Timeline change</small>
                  <strong style={{
                    display: "block",
                    color: "#b9a5ff",
                    marginTop: "5px"
                  }}>
                    {item.timelineChange > 0 ? "+" : ""}
                    {item.timelineChange} days
                  </strong>
                </div>

                <div>
                  <small style={{ color: "#85819d" }}>Resource change</small>
                  <strong style={{
                    display: "block",
                    color: "#b9a5ff",
                    marginTop: "5px"
                  }}>
                    {item.resourceChange > 0 ? "+" : ""}
                    {item.resourceChange}%
                  </strong>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

    </div>
  );
}
