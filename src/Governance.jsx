
import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck, ClipboardCheck, Clock3, AlertTriangle,
  Plus, Search, Trash2, Pencil, X, Check, History,
  CalendarDays, FolderKanban
} from "lucide-react";

const GOVERNANCE_KEY = "vector_governance_records";
const AUDIT_KEY = "vector_governance_audit";

const readStorage = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const initialRecords = [
  {
    id: 1,
    title: "Project Charter Approval",
    project: "Enterprise Transformation",
    category: "Documentation",
    owner: "Project Manager",
    dueDate: "2026-12-20",
    status: "Approved",
    notes: "Project charter reviewed and approved."
  },
  {
    id: 2,
    title: "Security Compliance Review",
    project: "Digital Platform",
    category: "Security",
    owner: "Security Team",
    dueDate: "2026-12-25",
    status: "Pending",
    notes: "Security review awaiting final approval."
  },
  {
    id: 3,
    title: "Budget Authorization",
    project: "Cloud Migration",
    category: "Financial",
    owner: "Finance Team",
    dueDate: "2026-12-15",
    status: "Non-Compliant",
    notes: "Budget documentation requires attention."
  }
];

const statusColors = {
  Approved: "#48c78e",
  Pending: "#e6b65c",
  "Non-Compliant": "#ef7777"
};

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={styles.statCard}>
      <div style={{ ...styles.statIcon, color, background: `${color}18` }}>
        <Icon size={21} />
      </div>
      <div>
        <div style={styles.statLabel}>{label}</div>
        <div style={styles.statValue}>{value}</div>
      </div>
    </div>
  );
}

export default function Governance({ projects = [] }) {
  const [records, setRecords] = useState(() => {
    const saved = readStorage(GOVERNANCE_KEY);
    return saved.length ? saved : initialRecords;
  });

  const [audit, setAudit] = useState(() => readStorage(AUDIT_KEY));
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    project: "",
    category: "Documentation",
    owner: "",
    dueDate: "",
    status: "Pending",
    notes: ""
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(GOVERNANCE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(AUDIT_KEY, JSON.stringify(audit));
  }, [audit]);

  const addAudit = (action, title) => {
    setAudit((previous) => [
      {
        id: Date.now(),
        action,
        title,
        date: new Date().toLocaleString()
      },
      ...previous
    ]);
  };

  const stats = useMemo(() => ({
    total: records.length,
    approved: records.filter((r) => r.status === "Approved").length,
    pending: records.filter((r) => r.status === "Pending").length,
    nonCompliant: records.filter((r) => r.status === "Non-Compliant").length
  }), [records]);

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      record.title.toLowerCase().includes(search.toLowerCase()) ||
      record.project.toLowerCase().includes(search.toLowerCase()) ||
      record.owner.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || record.status === filter;
    return matchesSearch && matchesFilter;
  });

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      project: projects[0]?.name || ""
    });
    setShowForm(true);
  };

  const openEditForm = (record) => {
    setEditingId(record.id);
    setForm({
      title: record.title,
      project: record.project,
      category: record.category,
      owner: record.owner,
      dueDate: record.dueDate,
      status: record.status,
      notes: record.notes || ""
    });
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.project.trim() || !form.owner.trim()) {
      return;
    }

    if (editingId !== null) {
      setRecords((previous) =>
        previous.map((record) =>
          record.id === editingId ? { ...form, id: editingId } : record
        )
      );
      addAudit("Updated", form.title);
    } else {
      const newRecord = { ...form, id: Date.now() };
      setRecords((previous) => [newRecord, ...previous]);
      addAudit("Created", form.title);
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteRecord = (record) => {
    if (!window.confirm(`Delete "${record.title}"?`)) return;

    setRecords((previous) =>
      previous.filter((item) => item.id !== record.id)
    );
    addAudit("Deleted", record.title);
  };

  const updateStatus = (record, status) => {
    setRecords((previous) =>
      previous.map((item) =>
        item.id === record.id ? { ...item, status } : item
      )
    );
    addAudit(`Status changed to ${status}`, record.title);
  };

  const projectNames = [
    ...new Set([
      ...projects.map((project) => project.name),
      ...records.map((record) => record.project)
    ])
  ];

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <div style={styles.eyebrow}>CONTROL & COMPLIANCE</div>
          <h1 style={styles.heading}>Governance</h1>
          <p style={styles.subtitle}>
            Monitor approvals, compliance requirements, and project governance.
          </p>
        </div>

        <button style={styles.primaryButton} onClick={openAddForm}>
          <Plus size={17} /> Add Requirement
        </button>
      </div>

      <div style={styles.statsGrid}>
        <StatCard icon={ShieldCheck} label="Total Requirements" value={stats.total} color="#a78bfa" />
        <StatCard icon={ClipboardCheck} label="Approved" value={stats.approved} color="#48c78e" />
        <StatCard icon={Clock3} label="Pending Approval" value={stats.pending} color="#e6b65c" />
        <StatCard icon={AlertTriangle} label="Non-Compliant" value={stats.nonCompliant} color="#ef7777" />
      </div>

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Governance Register</h2>
            <p style={styles.muted}>Track project requirements and approval status.</p>
          </div>
        </div>

        <div style={styles.toolbar}>
          <div style={styles.searchBox}>
            <Search size={17} color="#9995ad" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requirements, projects, owners..."
              style={styles.searchInput}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={styles.select}
          >
            <option>All</option>
            <option>Approved</option>
            <option>Pending</option>
            <option>Non-Compliant</option>
          </select>
        </div>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>REQUIREMENT</th>
                <th style={styles.th}>PROJECT</th>
                <th style={styles.th}>OWNER</th>
                <th style={styles.th}>DUE DATE</th>
                <th style={styles.th}>STATUS</th>
                <th style={styles.th}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td style={styles.td}>
                    <div style={styles.recordTitle}>{record.title}</div>
                    <div style={styles.smallText}>{record.category}</div>
                  </td>
                  <td style={styles.td}>{record.project}</td>
                  <td style={styles.td}>{record.owner}</td>
                  <td style={styles.td}>
                    <span style={styles.dateText}>
                      <CalendarDays size={14} />
                      {record.dueDate || "Not set"}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <select
                      value={record.status}
                      onChange={(e) => updateStatus(record, e.target.value)}
                      style={{
                        ...styles.statusSelect,
                        color: statusColors[record.status]
                      }}
                    >
                      <option>Approved</option>
                      <option>Pending</option>
                      <option>Non-Compliant</option>
                    </select>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actions}>
                      <button
                        style={styles.iconButton}
                        title="Edit"
                        onClick={() => openEditForm(record)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        style={{ ...styles.iconButton, color: "#ef7777" }}
                        title="Delete"
                        onClick={() => deleteRecord(record)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="6" style={styles.empty}>
                    No governance requirements found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div style={styles.auditSection}>
        <div style={styles.auditHeading}>
          <History size={19} color="#a78bfa" />
          <div>
            <h2 style={styles.sectionTitle}>Audit Activity</h2>
            <p style={styles.muted}>Recent changes made in the Governance module.</p>
          </div>
        </div>

        {audit.length === 0 ? (
          <p style={styles.emptyAudit}>No activity recorded yet.</p>
        ) : (
          <div style={styles.auditList}>
            {audit.slice(0, 8).map((item) => (
              <div style={styles.auditItem} key={item.id}>
                <div style={styles.auditDot} />
                <div style={{ flex: 1 }}>
                  <div style={styles.auditAction}>
                    {item.action}: <strong>{item.title}</strong>
                  </div>
                  <div style={styles.smallText}>{item.date}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div style={styles.overlay}>
          <form style={styles.modal} onSubmit={handleSubmit}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.sectionTitle}>
                  {editingId !== null ? "Edit Requirement" : "New Governance Requirement"}
                </h2>
                <p style={styles.muted}>Enter the requirement details below.</p>
              </div>
              <button
                type="button"
                style={styles.iconButton}
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label style={styles.label}>Requirement Title *</label>
            <input
              required
              style={styles.input}
              placeholder="e.g. Security Review"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />

            <label style={styles.label}>Project *</label>
            {projectNames.length > 0 ? (
              <select
                required
                style={styles.input}
                value={form.project}
                onChange={(e) => setForm({ ...form, project: e.target.value })}
              >
                <option value="">Select project</option>
                {projectNames.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            ) : (
              <input
                required
                style={styles.input}
                placeholder="Project name"
                value={form.project}
                onChange={(e) => setForm({ ...form, project: e.target.value })}
              />
            )}

            <div style={styles.formGrid}>
              <div>
                <label style={styles.label}>Category</label>
                <select
                  style={styles.input}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>Documentation</option>
                  <option>Security</option>
                  <option>Financial</option>
                  <option>Quality</option>
                  <option>Legal</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label style={styles.label}>Owner *</label>
                <input
                  required
                  style={styles.input}
                  placeholder="Responsible person/team"
                  value={form.owner}
                  onChange={(e) => setForm({ ...form, owner: e.target.value })}
                />
              </div>
            </div>

            <div style={styles.formGrid}>
              <div>
                <label style={styles.label}>Due Date</label>
                <input
                  type="date"
                  style={styles.input}
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
              <div>
                <label style={styles.label}>Status</label>
                <select
                  style={styles.input}
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Pending</option>
                  <option>Approved</option>
                  <option>Non-Compliant</option>
                </select>
              </div>
            </div>

            <label style={styles.label}>Notes / Remarks</label>
            <textarea
              style={{ ...styles.input, minHeight: 75, resize: "vertical" }}
              placeholder="Add supporting details..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" style={styles.primaryButton}>
                <Check size={16} />
                {editingId !== null ? "Save Changes" : "Create Requirement"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { color: "#f0edf8", padding: "8px 4px 30px", fontFamily: "inherit" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap", marginBottom: 28 },
  eyebrow: { color: "#a78bfa", fontSize: 11, letterSpacing: 2, fontWeight: 700, marginBottom: 8 },
  heading: { fontSize: 29, fontWeight: 750, margin: "0 0 7px" },
  subtitle: { color: "#9995ad", fontSize: 13, margin: 0 },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 15, marginBottom: 25 },
  statCard: { display: "flex", alignItems: "center", gap: 14, background: "#171625", border: "1px solid #302c43", borderRadius: 13, padding: 19 },
  statIcon: { width: 43, height: 43, borderRadius: 11, display: "grid", placeItems: "center" },
  statLabel: { color: "#9995ad", fontSize: 12, marginBottom: 5 },
  statValue: { fontSize: 25, fontWeight: 750 },
  section: { background: "#171625", border: "1px solid #302c43", borderRadius: 14, padding: 20, marginBottom: 20 },
  sectionHeader: { display: "flex", justifyContent: "space-between", marginBottom: 18 },
  sectionTitle: { fontSize: 17, fontWeight: 700, margin: 0 },
  muted: { color: "#9995ad", fontSize: 12, margin: "6px 0 0" },
  primaryButton: { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#8064d8", color: "#fff", border: 0, borderRadius: 9, padding: "11px 16px", fontWeight: 650, cursor: "pointer", fontSize: 13 },
  toolbar: { display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 17 },
  searchBox: { flex: 1, minWidth: 220, display: "flex", alignItems: "center", gap: 9, background: "#11101c", border: "1px solid #38334b", borderRadius: 8, padding: "0 12px" },
  searchInput: { background: "transparent", color: "#f0edf8", border: 0, outline: 0, padding: 11, width: "100%", fontSize: 13 },
  select: { background: "#11101c", color: "#e8e4f2", border: "1px solid #38334b", borderRadius: 8, padding: "10px 13px", outline: 0 },
  tableWrap: { width: "100%", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: 760, textAlign: "left" },
  th: { color: "#858198", fontSize: 10, letterSpacing: 1, padding: "13px 12px", borderBottom: "1px solid #302c43" },
  td: { color: "#d8d4e5", fontSize: 12, padding: "15px 12px", borderBottom: "1px solid #29263a" },
  recordTitle: { color: "#f0edf8", fontWeight: 650, marginBottom: 5 },
  smallText: { color: "#858198", fontSize: 11 },
  dateText: { display: "inline-flex", alignItems: "center", gap: 7, whiteSpace: "nowrap" },
  statusSelect: { background: "#11101c", border: "1px solid #38334b", borderRadius: 7, padding: "7px 9px", fontSize: 11, outline: 0, cursor: "pointer" },
  actions: { display: "flex", gap: 7 },
  iconButton: { background: "transparent", border: "1px solid #39354b", color: "#aaa4bd", borderRadius: 7, padding: 7, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  empty: { textAlign: "center", color: "#9995ad", padding: 30 },
  auditSection: { background: "#171625", border: "1px solid #302c43", borderRadius: 14, padding: 20 },
  auditHeading: { display: "flex", alignItems: "center", gap: 12, marginBottom: 20 },
  auditList: { display: "flex", flexDirection: "column" },
  auditItem: { display: "flex", alignItems: "flex-start", gap: 13, padding: "12px 0", borderBottom: "1px solid #29263a" },
  auditDot: { width: 8, height: 8, borderRadius: "50%", background: "#a78bfa", marginTop: 5, flexShrink: 0 },
  auditAction: { fontSize: 12, color: "#d8d4e5", marginBottom: 5 },
  emptyAudit: { color: "#9995ad", fontSize: 13 },
  overlay: { position: "fixed", inset: 0, background: "rgba(5,4,12,.78)", zIndex: 1000, display: "grid", placeItems: "center", padding: 16, overflowY: "auto" },
  modal: { width: "100%", maxWidth: 570, maxHeight: "90vh", overflowY: "auto", background: "#1b192b", border: "1px solid #403956", borderRadius: 15, padding: 23, boxShadow: "0 20px 70px #0008" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  label: { display: "block", color: "#b5b0c7", fontSize: 12, margin: "13px 0 7px" },
  input: { boxSizing: "border-box", width: "100%", background: "#11101c", color: "#f0edf8", border: "1px solid #38334b", borderRadius: 8, padding: "11px 12px", outline: 0, fontSize: 13 },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 },
  secondaryButton: { background: "#29263a", color: "#d8d4e5", border: "1px solid #403956", borderRadius: 9, padding: "10px 15px", cursor: "pointer" }
};
