
import { useMemo, useState } from "react";
import {
  FileText,
  Download,
  BriefcaseBusiness,
  ShieldAlert,
  Users,
  Target,
  TrendingUp,
  CircleCheck,
  AlertTriangle,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ExecutiveReports({ projects = [] }) {
  const [reportDate] = useState(
    new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  );

  const risks = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("vector_risks") || "[]");
    } catch {
      return [];
    }
  }, []);

  const members = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("vector_resource_members") || "[]"
      );
    } catch {
      return [];
    }
  }, []);

  const allocations = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("vector_resource_allocations") || "[]"
      );
    } catch {
      return [];
    }
  }, []);

  const decisions = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("vector_ai_decision_history") || "[]"
      );
    } catch {
      return [];
    }
  }, []);

  const activeProjects = projects.filter(
    (p) => String(p.status || "").toLowerCase() === "active"
  );

  const completedProjects = projects.filter(
    (p) => String(p.status || "").toLowerCase() === "completed"
  );

  const averageProgress = projects.length
    ? Math.round(
        projects.reduce((sum, p) => sum + Number(p.progress || 0), 0) /
          projects.length
      )
    : 0;

  const openRisks = risks.filter(
    (r) =>
      !["closed", "resolved"].includes(
        String(r.status || "").toLowerCase()
      )
  );

  const criticalRisks = openRisks.filter((r) =>
    ["critical", "high"].includes(
      String(r.severity || r.level || "").toLowerCase()
    )
  );

  const totalAllocated = allocations.reduce(
    (sum, a) =>
      sum + Number(a.allocation || a.percentage || 0),
    0
  );

  const latestDecisions = decisions.slice(0, 5);

  // ==========================================
  // PROFESSIONAL PDF EXPORT
  // ==========================================

  const exportReport = () => {
    try {
      const doc = new jsPDF();

      // HEADER
      doc.setFillColor(30, 25, 48);
      doc.rect(0, 0, 210, 42, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(25);
      doc.setFont("helvetica", "bold");
      doc.text("VECTOR", 14, 18);

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.text("EXECUTIVE PORTFOLIO REPORT", 14, 28);
      doc.text(`Generated: ${reportDate}`, 14, 36);

      // PORTFOLIO SUMMARY
      doc.setTextColor(35, 35, 45);
      doc.setFontSize(15);
      doc.setFont("helvetica", "bold");
      doc.text("Portfolio Summary", 14, 55);

      autoTable(doc, {
        startY: 61,
        head: [["Metric", "Value"]],
        body: [
          ["Total Projects", String(projects.length)],
          ["Active Projects", String(activeProjects.length)],
          ["Completed Projects", String(completedProjects.length)],
          ["Average Progress", `${averageProgress}%`],
          ["Open Risks", String(openRisks.length)],
          ["High / Critical Risks", String(criticalRisks.length)],
          ["Team Members", String(members.length)],
          ["Recorded Allocations", String(allocations.length)],
        ],
        theme: "grid",
        headStyles: {
          fillColor: [75, 55, 125],
        },
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
      });

      // PROJECT DETAILS
      let y = doc.lastAutoTable.finalY + 13;

      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(15);
      doc.setFont("helvetica", "bold");
      doc.text("Project Portfolio Details", 14, y);

      autoTable(doc, {
        startY: y + 6,
        head: [["Project", "Status", "Progress", "Priority"]],
        body: projects.length
          ? projects.map((p) => [
              p.name || "Unnamed Project",
              p.status || "Unspecified",
              `${Number(p.progress || 0)}%`,
              p.priority || "Not set",
            ])
          : [["No projects available", "-", "-", "-"]],
        theme: "grid",
        headStyles: {
          fillColor: [75, 55, 125],
        },
        styles: {
          fontSize: 8,
          cellPadding: 3,
        },
      });

      // RISK SUMMARY
      y = doc.lastAutoTable.finalY + 13;

      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(15);
      doc.text("Risk Intelligence", 14, y);

      autoTable(doc, {
        startY: y + 6,
        head: [["Risk Metric", "Count"]],
        body: [
          ["Total Risks", String(risks.length)],
          ["Open Risks", String(openRisks.length)],
          ["High / Critical Open Risks", String(criticalRisks.length)],
        ],
        theme: "grid",
        headStyles: {
          fillColor: [130, 75, 65],
        },
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
      });

      // RESOURCE SUMMARY
      y = doc.lastAutoTable.finalY + 13;

      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(15);
      doc.text("Resource Planning", 14, y);

      autoTable(doc, {
        startY: y + 6,
        head: [["Resource Metric", "Value"]],
        body: [
          ["Registered Team Members", String(members.length)],
          ["Recorded Allocations", String(allocations.length)],
          ["Combined Recorded Allocation", `${totalAllocated}%`],
        ],
        theme: "grid",
        headStyles: {
          fillColor: [55, 115, 95],
        },
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
      });

      // STRATEGIC DECISIONS
      y = doc.lastAutoTable.finalY + 13;

      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(15);
      doc.text("Recent Strategic Decisions", 14, y);

      autoTable(doc, {
        startY: y + 6,
        head: [["No.", "Decision"]],
        body: latestDecisions.length
          ? latestDecisions.map((d, i) => [
              String(i + 1),
              d.title ||
                d.question ||
                d.name ||
                "Saved decision",
            ])
          : [["-", "No saved decisions"]],
        theme: "grid",
        headStyles: {
          fillColor: [75, 55, 125],
        },
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
      });

      // EXECUTIVE OBSERVATIONS
      y = doc.lastAutoTable.finalY + 13;

      if (y > 245) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(15);
      doc.text("Executive Observations", 14, y);

      const observations = [
        `Portfolio contains ${projects.length} projects with an average recorded progress of ${averageProgress}%.`,
        criticalRisks.length > 0
          ? `${criticalRisks.length} high or critical open risks require management review.`
          : "No high or critical open risks are currently recorded.",
        `Resource register contains ${members.length} team members and ${allocations.length} recorded allocations.`,
      ];

      autoTable(doc, {
        startY: y + 6,
        head: [["Management Observations"]],
        body: observations.map((item) => [item]),
        theme: "grid",
        headStyles: {
          fillColor: [75, 55, 125],
        },
        styles: {
          fontSize: 9,
          cellPadding: 5,
        },
      });

      // FOOTER ON EVERY PAGE
      const pageCount = doc.internal.getNumberOfPages();

      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);

        doc.setFontSize(8);
        doc.setTextColor(120, 120, 130);

        doc.text(
          `VECTOR Executive Intelligence | Page ${i} of ${pageCount}`,
          14,
          287
        );
      }

      // DOWNLOAD
      doc.save("VECTOR-Executive-Portfolio-Report.pdf");
    } catch (error) {
      console.error("PDF export error:", error);
      alert("Unable to generate the PDF. Please check the browser console.");
    }
  };

  // ==========================================
  // DASHBOARD STYLES
  // ==========================================

  const styles = {
    page: {
      color: "#e9e5f5",
      padding: "8px 2px 30px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 16,
      marginBottom: 25,
    },
    eyebrow: {
      color: "#a78bfa",
      fontSize: 11,
      letterSpacing: 2,
      fontWeight: 800,
      marginBottom: 8,
    },
    heading: {
      fontSize: 27,
      fontWeight: 800,
      margin: "0 0 7px",
    },
    subtitle: {
      color: "#9992ad",
      fontSize: 13,
      margin: 0,
    },
    button: {
      background: "linear-gradient(135deg,#7655d9,#a16ce8)",
      border: "none",
      color: "white",
      padding: "11px 17px",
      borderRadius: 10,
      display: "flex",
      alignItems: "center",
      gap: 8,
      cursor: "pointer",
      fontWeight: 700,
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
      gap: 15,
      marginBottom: 23,
    },
    card: {
      background: "rgba(29,25,48,.85)",
      border: "1px solid rgba(167,139,250,.15)",
      borderRadius: 15,
      padding: 19,
    },
    cardTop: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 17,
    },
    iconBox: {
      width: 37,
      height: 37,
      borderRadius: 11,
      background: "rgba(167,139,250,.13)",
      color: "#bba2ff",
      display: "grid",
      placeItems: "center",
    },
    metric: {
      fontSize: 29,
      fontWeight: 800,
      marginBottom: 5,
    },
    metricLabel: {
      color: "#a49bb8",
      fontSize: 12,
    },
    section: {
      background: "rgba(29,25,48,.85)",
      border: "1px solid rgba(167,139,250,.15)",
      borderRadius: 15,
      padding: 21,
      marginBottom: 18,
    },
    sectionTitle: {
      display: "flex",
      alignItems: "center",
      gap: 9,
      fontSize: 16,
      fontWeight: 800,
      margin: "0 0 17px",
    },
    tableWrap: {
      overflowX: "auto",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: 520,
      fontSize: 12,
    },
    th: {
      color: "#9189a8",
      textAlign: "left",
      padding: "11px 10px",
      borderBottom: "1px solid #37304b",
      fontWeight: 700,
    },
    td: {
      padding: "13px 10px",
      borderBottom: "1px solid rgba(255,255,255,.06)",
      color: "#d8d2e8",
    },
    progressTrack: {
      height: 6,
      width: 90,
      borderRadius: 10,
      background: "#39334b",
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      borderRadius: 10,
      background: "linear-gradient(90deg,#8b6ae8,#b49aff)",
    },
    tag: {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: 20,
      background: "rgba(167,139,250,.13)",
      color: "#c4b2ff",
      fontSize: 10,
      fontWeight: 800,
      textTransform: "capitalize",
    },
    empty: {
      color: "#8f87a3",
      fontSize: 13,
      padding: "15px 0",
    },
    insight: {
      display: "flex",
      gap: 12,
      padding: 13,
      background: "rgba(167,139,250,.07)",
      borderRadius: 10,
      marginBottom: 10,
      fontSize: 12,
      lineHeight: 1.6,
    },
  };

  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>
            EXECUTIVE INTELLIGENCE / REPORTING
          </div>

          <h1 style={styles.heading}>Executive Reports</h1>

          <p style={styles.subtitle}>
            Portfolio performance, risk exposure and resource overview.
          </p>

          <p style={{ ...styles.subtitle, marginTop: 7 }}>
            <CalendarDays
              size={13}
              style={{ verticalAlign: "middle" }}
            />{" "}
            Report generated: {reportDate}
          </p>
        </div>

        <button style={styles.button} onClick={exportReport}>
          <Download size={16} />
          Export PDF Report
        </button>
      </div>

      <div style={styles.grid}>
        <Metric
          icon={<BriefcaseBusiness size={18} />}
          label="Total Projects"
          value={projects.length}
          styles={styles}
        />

        <Metric
          icon={<TrendingUp size={18} />}
          label="Average Progress"
          value={`${averageProgress}%`}
          styles={styles}
        />

        <Metric
          icon={<ShieldAlert size={18} />}
          label="Open Risks"
          value={openRisks.length}
          styles={styles}
        />

        <Metric
          icon={<Users size={18} />}
          label="Team Members"
          value={members.length}
          styles={styles}
        />
      </div>

      {/* PROJECT OVERVIEW */}

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <Target size={18} color="#b49aff" />
          Portfolio Project Overview
        </h3>

        {projects.length === 0 ? (
          <p style={styles.empty}>
            No projects available yet.
          </p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Project</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Progress</th>
                  <th style={styles.th}>Priority</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((p, index) => (
                  <tr key={p.id || p.code || index}>
                    <td style={styles.td}>
                      <strong>
                        {p.name || "Unnamed Project"}
                      </strong>
                    </td>

                    <td style={styles.td}>
                      <span style={styles.tag}>
                        {p.status || "Unspecified"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 9,
                        }}
                      >
                        <div style={styles.progressTrack}>
                          <div
                            style={{
                              ...styles.progressFill,
                              width: `${Math.max(
                                0,
                                Math.min(
                                  100,
                                  Number(p.progress || 0)
                                )
                              )}%`,
                            }}
                          />
                        </div>

                        {Number(p.progress || 0)}%
                      </div>
                    </td>

                    <td style={styles.td}>
                      {p.priority || "Not set"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RISK AND RESOURCE SUMMARY */}

      <div style={styles.grid}>
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <ShieldAlert size={18} color="#f0a36a" />
            Risk Intelligence
          </h3>

          <div style={styles.metric}>
            {criticalRisks.length}
          </div>

          <div style={styles.metricLabel}>
            High / critical open risks
          </div>

          <p style={styles.subtitle}>
            {openRisks.length} open risks out of {risks.length} recorded risks.
          </p>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <Users size={18} color="#8dd8bd" />
            Resource Utilization
          </h3>

          <div style={styles.metric}>
            {members.length}
          </div>

          <div style={styles.metricLabel}>
            Team members registered
          </div>

          <p style={styles.subtitle}>
            {allocations.length} recorded allocations · {totalAllocated}%
            combined allocation
          </p>
        </div>
      </div>

      {/* DECISIONS */}

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <FileText size={18} color="#b49aff" />
          Recent Strategic Decisions
        </h3>

        {latestDecisions.length === 0 ? (
          <p style={styles.empty}>
            No saved decisions yet. Create and save a decision in AI Decision
            Studio to see it here.
          </p>
        ) : (
          latestDecisions.map((decision, index) => (
            <div
              key={decision.id || index}
              style={styles.insight}
            >
              <CircleCheck size={17} color="#8dd8bd" />

              <div>
                <strong>
                  {decision.title ||
                    decision.question ||
                    decision.name ||
                    "Saved decision"}
                </strong>

                <div style={styles.subtitle}>
                  {decision.date ||
                    decision.createdAt ||
                    "Saved decision"}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* EXECUTIVE OBSERVATIONS */}

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>
          <TrendingUp size={18} color="#8dd8bd" />
          Executive Observations
        </h3>

        <div style={styles.insight}>
          <RefreshCw size={17} color="#b49aff" />

          <span>
            The portfolio currently contains {projects.length} projects with
            an average recorded progress of {averageProgress}%.
          </span>
        </div>

        <div style={styles.insight}>
          <AlertTriangle size={17} color="#f0a36a" />

          <span>
            {criticalRisks.length > 0
              ? `${criticalRisks.length} high or critical open risks require management review.`
              : "No high or critical open risks are currently recorded."}
          </span>
        </div>

        <div style={styles.insight}>
          <Users size={17} color="#8dd8bd" />

          <span>
            The resource register currently contains {members.length} team
            members and {allocations.length} recorded allocations.
          </span>
        </div>
      </div>

      <p
        style={{
          ...styles.subtitle,
          textAlign: "center",
          marginTop: 22,
        }}
      >
        VECTOR Executive Intelligence · Report based on currently saved
        workspace data.
      </p>
    </div>
  );
}

// ==========================================
// REUSABLE KPI CARD
// ==========================================

function Metric({ icon, label, value, styles }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardTop}>
        <div style={styles.iconBox}>
          {icon}
        </div>

        <FileText size={15} color="#756b91" />
      </div>

      <div style={styles.metric}>{value}</div>

      <div style={styles.metricLabel}>{label}</div>
    </div>
  );
}
