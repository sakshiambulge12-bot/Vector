
import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  BriefcaseBusiness,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Plus,
  X,
  Gauge,
  FolderKanban,
  Search,
  BarChart3,
  PieChart as PieIcon
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const MEMBER_KEY = "vector_resource_members";
const ALLOCATION_KEY = "vector_resource_allocations";

const COLORS = {
  available: "#65c7e8",
  high: "#e8b66b",
  full: "#58d6ad",
  over: "#ef8c8c",
  purple: "#b9a5ff"
};

const panelStyle = {
  background: "#11121e",
  border: "1px solid #292a3d",
  borderRadius: "15px",
  padding: "21px"
};

const inputStyle = {
  width: "100%",
  padding: "11px 13px",
  background: "#171827",
  color: "#f5f3ff",
  border: "1px solid #343448",
  borderRadius: "9px",
  outline: "none",
  fontSize: "13px",
  boxSizing: "border-box"
};

const labelStyle = {
  display: "block",
  color: "#aaa7bd",
  fontSize: "12px",
  marginBottom: "8px"
};

function readStorage(key) {
  try {
    const value = localStorage.getItem(key);
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function MetricCard({ title, value, description, icon: Icon, color }) {
  return (
    <div style={{ ...panelStyle, minWidth: 0 }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <span style={{ color: "#aaa7bd", fontSize: "13px" }}>
          {title}
        </span>

        <span style={{
          background: `${color}18`,
          color,
          padding: "9px",
          borderRadius: "9px"
        }}>
          <Icon size={19} />
        </span>
      </div>

      <h2 style={{
        color: "#f5f3ff",
        fontSize: "27px",
        margin: "17px 0 6px"
      }}>
        {value}
      </h2>

      <small style={{ color: "#85819d" }}>
        {description}
      </small>
    </div>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div style={{
      background: "#202135",
      border: "1px solid #44445e",
      borderRadius: "9px",
      padding: "11px 14px",
      color: "#f5f3ff"
    }}>
      <strong style={{ fontSize: "12px" }}>
        {label || payload[0].name}
      </strong>

      {payload.map((item, index) => (
        <p key={index} style={{
          color: item.color || item.payload?.fill || "#b9a5ff",
          fontSize: "12px",
          margin: "6px 0 0"
        }}>
          {item.name}: {item.value}%
        </p>
      ))}
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div style={{
      minHeight: "220px",
      display: "grid",
      placeItems: "center",
      textAlign: "center",
      color: "#85819d",
      fontSize: "13px"
    }}>
      <div>
        <BarChart3 size={30} style={{ marginBottom: "10px" }} />
        <p>{message}</p>
      </div>
    </div>
  );
}

export default function ResourcePlanning({ projects = [] }) {
  const [members, setMembers] = useState(readStorage(MEMBER_KEY));
  const [allocations, setAllocations] = useState(
    readStorage(ALLOCATION_KEY)
  );

  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showAllocationForm, setShowAllocationForm] = useState(false);

  const [search, setSearch] = useState("");

  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberCapacity, setMemberCapacity] = useState("100");

  const [selectedMember, setSelectedMember] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [allocationPercent, setAllocationPercent] = useState("25");

  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(MEMBER_KEY, JSON.stringify(members));
    } catch {
      setMessage("Unable to save team members in browser storage.");
    }
  }, [members]);

  useEffect(() => {
    try {
      localStorage.setItem(ALLOCATION_KEY, JSON.stringify(allocations));
    } catch {
      setMessage("Unable to save allocations in browser storage.");
    }
  }, [allocations]);

  function getMemberAllocation(memberId) {
    return allocations
      .filter(item => item.memberId === memberId)
      .reduce((total, item) => total + Number(item.percentage || 0), 0);
  }

  function getMemberCapacity(member) {
    return Number(member.capacity) || 100;
  }

  function getWorkloadStatus(member) {
    const allocated = getMemberAllocation(member.id);
    const capacity = getMemberCapacity(member);

    if (allocated > capacity) return "Overallocated";
    if (allocated === capacity) return "Fully Allocated";
    if (allocated >= capacity * 0.75) return "High Workload";
    return "Available";
  }

  function getStatusColor(status) {
    if (status === "Overallocated") return COLORS.over;
    if (status === "Fully Allocated") return COLORS.full;
    if (status === "High Workload") return COLORS.high;
    return COLORS.available;
  }

  function addMember(event) {
    event.preventDefault();

    if (!memberName.trim() || !memberRole.trim()) {
      setMessage("Please enter the team member's name and role.");
      return;
    }

    const capacity = Number(memberCapacity);

    if (!Number.isFinite(capacity) || capacity <= 0 || capacity > 100) {
      setMessage("Capacity must be between 1 and 100.");
      return;
    }

    const newMember = {
      id: `MEM-${Date.now()}`,
      name: memberName.trim(),
      role: memberRole.trim(),
      capacity
    };

    setMembers(previous => [...previous, newMember]);

    setMemberName("");
    setMemberRole("");
    setMemberCapacity("100");
    setShowMemberForm(false);
    setMessage("Team member added successfully.");
  }

  function addAllocation(event) {
    event.preventDefault();

    const percentage = Number(allocationPercent);

    if (!selectedMember || !selectedProject) {
      setMessage("Please select a team member and project.");
      return;
    }

    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      setMessage("Allocation must be between 1 and 100.");
      return;
    }

    const member = members.find(item => item.id === selectedMember);

    const project = projects.find(
      item => String(item.code) === String(selectedProject)
    );

    if (!member || !project) {
      setMessage("The selected member or project could not be found.");
      return;
    }

    const alreadyAssigned = allocations.some(
      item =>
        item.memberId === selectedMember &&
        item.projectCode === selectedProject
    );

    if (alreadyAssigned) {
      setMessage("This team member is already assigned to that project.");
      return;
    }

    const newAllocation = {
      id: `ALLOC-${Date.now()}`,
      memberId: selectedMember,
      projectCode: selectedProject,
      projectName: project.name,
      percentage
    };

    setAllocations(previous => [...previous, newAllocation]);

    setSelectedMember("");
    setSelectedProject("");
    setAllocationPercent("25");
    setShowAllocationForm(false);
    setMessage("Project allocation added successfully.");
  }

  function deleteMember(memberId) {
    const confirmed = window.confirm(
      "Delete this team member and all their project allocations?"
    );

    if (!confirmed) return;

    setMembers(previous =>
      previous.filter(item => item.id !== memberId)
    );

    setAllocations(previous =>
      previous.filter(item => item.memberId !== memberId)
    );

    setMessage("Team member and their allocations deleted.");
  }

  function deleteAllocation(allocationId) {
    setAllocations(previous =>
      previous.filter(item => item.id !== allocationId)
    );

    setMessage("Project allocation removed.");
  }

  // WORKLOAD COUNTS

  const statusCounts = {
    Available: 0,
    "High Workload": 0,
    "Fully Allocated": 0,
    Overallocated: 0
  };

  members.forEach(member => {
    statusCounts[getWorkloadStatus(member)] += 1;
  });

  const totalAllocated = allocations.reduce(
    (total, item) => total + Number(item.percentage || 0),
    0
  );

  const overallocatedCount = statusCounts.Overallocated;
  const availableCount = statusCounts.Available;

  const filteredMembers = members.filter(member =>
    `${member.name} ${member.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // CHART 1: WORKLOAD DISTRIBUTION

  const workloadChartData = [
    {
      name: "Available",
      value: statusCounts.Available,
      fill: COLORS.available
    },
    {
      name: "High Workload",
      value: statusCounts["High Workload"],
      fill: COLORS.high
    },
    {
      name: "Fully Allocated",
      value: statusCounts["Fully Allocated"],
      fill: COLORS.full
    },
    {
      name: "Overallocated",
      value: statusCounts.Overallocated,
      fill: COLORS.over
    }
  ].filter(item => item.value > 0);

  // CHART 2: CAPACITY VS ALLOCATION

  const capacityChartData = members.map(member => ({
    name: member.name,
    Capacity: getMemberCapacity(member),
    Allocated: getMemberAllocation(member.id)
  }));

  // CHART 3: PROJECT-WISE ALLOCATION

  const projectChartData = projects.map(project => {
    const assigned = allocations
      .filter(item => String(item.projectCode) === String(project.code))
      .reduce(
        (total, item) => total + Number(item.percentage || 0),
        0
      );

    return {
      name: project.name,
      Allocation: assigned
    };
  }).filter(item => item.Allocation > 0);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "23px"
    }}>

      {/* HEADER */}

      <div>
        <span className="eyebrow" style={{
          display: "flex",
          alignItems: "center",
          gap: "8px"
        }}>
          <Users size={15} />
          PORTFOLIO RESOURCE INTELLIGENCE
        </span>

        <h1 style={{
          color: "#f5f3ff",
          fontSize: "30px",
          margin: "10px 0"
        }}>
          Resource Planning
        </h1>

        <p style={{
          color: "#9693ad",
          fontSize: "14px",
          margin: 0
        }}>
          Manage team capacity, project assignments and resource utilization.
        </p>
      </div>

      {/* KPI CARDS */}

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
        gap: "15px"
      }}>
        <MetricCard
          title="Team Members"
          value={members.length}
          description="Registered resources"
          icon={Users}
          color={COLORS.purple}
        />

        <MetricCard
          title="Project Assignments"
          value={allocations.length}
          description="Active allocation records"
          icon={FolderKanban}
          color={COLORS.available}
        />

        <MetricCard
          title="Total Allocations"
          value={`${totalAllocated}%`}
          description="Combined allocation percentages"
          icon={Activity}
          color={COLORS.full}
        />

        <MetricCard
          title="Overallocated"
          value={overallocatedCount}
          description="Members exceeding capacity"
          icon={AlertTriangle}
          color={COLORS.over}
        />
      </div>

      {/* RESOURCE NOTICE */}

      <div style={{
        ...panelStyle,
        display: "flex",
        alignItems: "flex-start",
        gap: "13px",
        background: "rgba(143,116,255,0.06)",
        borderColor: "rgba(143,116,255,0.2)"
      }}>
        <Gauge size={21} color={COLORS.purple} />

        <div>
          <strong style={{ color: "#f5f3ff", fontSize: "14px" }}>
            Resource capacity tracking
          </strong>

          <p style={{
            color: "#aaa7bd",
            fontSize: "13px",
            lineHeight: 1.6,
            margin: "7px 0 0"
          }}>
            Each member has a capacity percentage. Their workload is calculated
            from their project allocations. Allocations above capacity are flagged.
          </p>
        </div>
      </div>

      {/* ACTIONS */}

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <button
          type="button"
          className="create-button"
          onClick={() => {
            setShowMemberForm(!showMemberForm);
            setShowAllocationForm(false);
            setMessage("");
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 17px"
          }}
        >
          <UserPlus size={16} />
          Add Team Member
        </button>

        <button
          type="button"
          onClick={() => {
            setShowAllocationForm(!showAllocationForm);
            setShowMemberForm(false);
            setMessage("");
          }}
          disabled={!members.length || !projects.length}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "12px 17px",
            borderRadius: "9px",
            border: "1px solid #65558f",
            background: "rgba(143,116,255,0.12)",
            color: "#c7b7ff",
            cursor: members.length && projects.length
              ? "pointer"
              : "not-allowed",
            opacity: members.length && projects.length ? 1 : 0.5
          }}
        >
          <Plus size={16} />
          Assign to Project
        </button>
      </div>

      {/* ADD MEMBER FORM */}

      {showMemberForm && (
        <section style={panelStyle}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px"
          }}>
            <h2 style={{
              color: "#f5f3ff",
              fontSize: "17px",
              margin: 0
            }}>
              Add Team Member
            </h2>

            <button
              type="button"
              onClick={() => setShowMemberForm(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#aaa7bd",
                cursor: "pointer"
              }}
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={addMember}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px"
            }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input
                  value={memberName}
                  onChange={event => setMemberName(event.target.value)}
                  placeholder="e.g. Alex Morgan"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Role / Designation</label>
                <input
                  value={memberRole}
                  onChange={event => setMemberRole(event.target.value)}
                  placeholder="e.g. Project Manager"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Capacity (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={memberCapacity}
                  onChange={event => setMemberCapacity(event.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <button
              type="submit"
              className="create-button"
              style={{ marginTop: "18px", padding: "11px 18px" }}
            >
              <Plus size={15} />
              Save Team Member
            </button>
          </form>
        </section>
      )}

      {/* ALLOCATION FORM */}

      {showAllocationForm && (
        <section style={panelStyle}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px"
          }}>
            <h2 style={{
              color: "#f5f3ff",
              fontSize: "17px",
              margin: 0
            }}>
              Assign Resource to Project
            </h2>

            <button
              type="button"
              onClick={() => setShowAllocationForm(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#aaa7bd",
                cursor: "pointer"
              }}
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={addAllocation}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px"
            }}>
              <div>
                <label style={labelStyle}>Team Member</label>
                <select
                  value={selectedMember}
                  onChange={event => setSelectedMember(event.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select member</option>

                  {members.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name} — {member.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Project</label>
                <select
                  value={selectedProject}
                  onChange={event => setSelectedProject(event.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select project</option>

                  {projects.map((project, index) => (
                    <option
                      key={project.code ?? index}
                      value={String(project.code)}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Allocation (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={allocationPercent}
                  onChange={event => setAllocationPercent(event.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <button
              type="submit"
              className="create-button"
              style={{ marginTop: "18px", padding: "11px 18px" }}
            >
              <Plus size={15} />
              Save Allocation
            </button>
          </form>
        </section>
      )}

      {/* MESSAGE */}

      {message && (
        <p style={{
          color: message.includes("Please") ||
            message.includes("Unable") ||
            message.includes("must") ||
            message.includes("could not")
            ? "#f4a261"
            : "#58d6ad",
          fontSize: "13px",
          margin: 0
        }}>
          {message}
        </p>
      )}

      {/* ANALYTICS SECTION */}

      <section style={panelStyle}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "7px"
        }}>
          <BarChart3 size={21} color={COLORS.purple} />
          <h2 style={{
            color: "#f5f3ff",
            fontSize: "19px",
            margin: 0
          }}>
            Resource Analytics
          </h2>
        </div>

        <p style={{
          color: "#85819d",
          fontSize: "12px",
          margin: "0 0 22px"
        }}>
          Live visual analysis based on your team members and project allocations.
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "17px"
        }}>

          {/* WORKLOAD DISTRIBUTION */}

          <div style={{
            background: "#171827",
            border: "1px solid #343448",
            borderRadius: "12px",
            padding: "17px",
            minWidth: 0
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "9px"
            }}>
              <PieIcon size={18} color={COLORS.purple} />
              <strong style={{ color: "#f5f3ff", fontSize: "14px" }}>
                Workload Distribution
              </strong>
            </div>

            {workloadChartData.length === 0 ? (
              <EmptyChart message="Add team members to view workload distribution." />
            ) : (
              <>
                <div style={{ width: "100%", height: "225px", marginTop: "12px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={workloadChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={55}
                        outerRadius={82}
                        paddingAngle={4}
                      >
                        {workloadChartData.map(item => (
                          <Cell key={item.name} fill={item.fill} />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          background: "#202135",
                          border: "1px solid #44445e",
                          borderRadius: "9px",
                          color: "#f5f3ff"
                        }}
                        formatter={(value, name) => [
                          `${value} member(s)`,
                          name
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px"
                }}>
                  {[
                    ["Available", COLORS.available],
                    ["High Workload", COLORS.high],
                    ["Fully Allocated", COLORS.full],
                    ["Overallocated", COLORS.over]
                  ].map(([name, color]) => (
                    <div key={name} style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "7px"
                    }}>
                      <span style={{
                        width: "9px",
                        height: "9px",
                        borderRadius: "50%",
                        background: color
                      }} />
                      <small style={{
                        color: "#aaa7bd",
                        fontSize: "11px"
                      }}>
                        {name}: {statusCounts[name]}
                      </small>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* CAPACITY VS ALLOCATION */}

          <div style={{
            background: "#171827",
            border: "1px solid #343448",
            borderRadius: "12px",
            padding: "17px",
            minWidth: 0
          }}>
            <strong style={{ color: "#f5f3ff", fontSize: "14px" }}>
              Capacity vs Allocation
            </strong>

            <p style={{
              color: "#85819d",
              fontSize: "11px",
              margin: "7px 0 0"
            }}>
              Comparison for each team member
            </p>

            {capacityChartData.length === 0 ? (
              <EmptyChart message="Add team members to compare capacity." />
            ) : (
              <div style={{ width: "100%", height: "275px", marginTop: "12px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={capacityChartData}
                    margin={{ top: 10, right: 8, left: -18, bottom: 5 }}
                  >
                    <CartesianGrid
                      stroke="#343448"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#aaa7bd", fontSize: 10 }}
                      axisLine={{ stroke: "#343448" }}
                      tickLine={false}
                    />

                    <YAxis
                      domain={[0, 110]}
                      tick={{ fill: "#85819d", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Legend
                      wrapperStyle={{
                        color: "#aaa7bd",
                        fontSize: "11px"
                      }}
                    />

                    <Bar
                      dataKey="Capacity"
                      fill="#716a91"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="Allocated"
                      fill={COLORS.purple}
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* PROJECT-WISE ALLOCATION */}

      <section style={panelStyle}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "7px"
        }}>
          <FolderKanban size={20} color={COLORS.available} />

          <h2 style={{
            color: "#f5f3ff",
            fontSize: "18px",
            margin: 0
          }}>
            Project-wise Resource Allocation
          </h2>
        </div>

        <p style={{
          color: "#85819d",
          fontSize: "12px",
          margin: "0 0 18px"
        }}>
          Combined team allocation assigned to each project.
        </p>

        {projectChartData.length === 0 ? (
          <EmptyChart message="Assign team members to projects to see this chart." />
        ) : (
          <div style={{ width: "100%", height: Math.max(240, projectChartData.length * 65) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectChartData}
                layout="vertical"
                margin={{ top: 5, right: 25, left: 15, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#343448"
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  tick={{ fill: "#85819d", fontSize: 11 }}
                  axisLine={{ stroke: "#343448" }}
                  tickLine={false}
                  unit="%"
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={125}
                  tick={{ fill: "#c9c5d9", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "#202135",
                    border: "1px solid #44445e",
                    borderRadius: "9px",
                    color: "#f5f3ff"
                  }}
                  formatter={value => [`${value}%`, "Allocation"]}
                />

                <Bar
                  dataKey="Allocation"
                  fill={COLORS.purple}
                  radius={[0, 6, 6, 0]}
                  barSize={25}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* TEAM WORKLOAD */}

      <section style={panelStyle}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          marginBottom: "20px"
        }}>
          <div>
            <span className="eyebrow">RESOURCE DIRECTORY</span>

            <h2 style={{
              color: "#f5f3ff",
              fontSize: "19px",
              margin: "6px 0 0"
            }}>
              Team Workload
            </h2>
          </div>

          <div style={{
            position: "relative",
            width: "220px",
            maxWidth: "100%"
          }}>
            <Search
              size={16}
              color="#85819d"
              style={{
                position: "absolute",
                left: "11px",
                top: "12px"
              }}
            />

            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search members..."
              style={{
                ...inputStyle,
                paddingLeft: "34px"
              }}
            />
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "32px 10px",
            color: "#9693ad"
          }}>
            <Users size={28} />
            <p style={{ marginBottom: "5px" }}>
              {members.length
                ? "No matching team members found."
                : "No team members added yet."}
            </p>
            <small>
              Add a team member to start tracking resource capacity.
            </small>
          </div>
        ) : (
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px"
          }}>
            {filteredMembers.map(member => {
              const allocated = getMemberAllocation(member.id);
              const capacity = getMemberCapacity(member);
              const workload = capacity
                ? (allocated / capacity) * 100
                : 0;

              const status = getWorkloadStatus(member);
              const statusColor = getStatusColor(status);

              const memberAssignments = allocations.filter(
                item => item.memberId === member.id
              );

              return (
                <div
                  key={member.id}
                  style={{
                    background: "#171827",
                    border: "1px solid #343448",
                    borderRadius: "12px",
                    padding: "17px"
                  }}
                >
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "12px"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px"
                    }}>
                      <div style={{
                        width: "42px",
                        height: "42px",
                        borderRadius: "12px",
                        display: "grid",
                        placeItems: "center",
                        background: "rgba(143,116,255,0.14)",
                        color: "#c7b7ff",
                        fontWeight: "700"
                      }}>
                        {member.name.slice(0, 1).toUpperCase()}
                      </div>

                      <div>
                        <strong style={{
                          color: "#f5f3ff",
                          fontSize: "14px"
                        }}>
                          {member.name}
                        </strong>

                        <p style={{
                          color: "#9693ad",
                          fontSize: "12px",
                          margin: "5px 0 0"
                        }}>
                          {member.role}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteMember(member.id)}
                      title="Delete team member"
                      aria-label={`Delete ${member.name}`}
                      style={{
                        background: "transparent",
                        border: "1px solid #493442",
                        color: "#ef8c8c",
                        padding: "8px",
                        borderRadius: "8px",
                        cursor: "pointer"
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "20px",
                    gap: "10px"
                  }}>
                    <span style={{
                      color: "#aaa7bd",
                      fontSize: "12px"
                    }}>
                      Workload utilization
                    </span>

                    <strong style={{
                      color: statusColor,
                      fontSize: "13px"
                    }}>
                      {allocated}% / {capacity}%
                    </strong>
                  </div>

                  <div style={{
                    height: "8px",
                    background: "#292a3d",
                    borderRadius: "20px",
                    overflow: "hidden",
                    marginTop: "10px"
                  }}>
                    <div style={{
                      width: `${Math.min(workload, 100)}%`,
                      height: "100%",
                      background: statusColor,
                      borderRadius: "20px"
                    }} />
                  </div>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                    marginTop: "13px"
                  }}>
                    <span style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      color: statusColor,
                      fontSize: "12px"
                    }}>
                      {status === "Overallocated"
                        ? <AlertTriangle size={14} />
                        : <CheckCircle2 size={14} />}
                      {status}
                    </span>

                    <span style={{
                      color: "#85819d",
                      fontSize: "12px"
                    }}>
                      {Math.max(capacity - allocated, 0)}% capacity remaining
                    </span>
                  </div>

                  {memberAssignments.length > 0 && (
                    <div style={{
                      marginTop: "15px",
                      paddingTop: "13px",
                      borderTop: "1px solid #343448"
                    }}>
                      <small style={{
                        color: "#85819d",
                        display: "block",
                        marginBottom: "10px"
                      }}>
                        PROJECT ASSIGNMENTS
                      </small>

                      {memberAssignments.map(item => (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "9px"
                          }}
                        >
                          <span style={{
                            color: "#c9c5d9",
                            fontSize: "12px"
                          }}>
                            {item.projectName}
                          </span>

                          <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px"
                          }}>
                            <strong style={{
                              color: COLORS.purple,
                              fontSize: "12px"
                            }}>
                              {item.percentage}%
                            </strong>

                            <button
                              type="button"
                              onClick={() => deleteAllocation(item.id)}
                              title="Remove allocation"
                              aria-label="Remove project allocation"
                              style={{
                                background: "transparent",
                                border: "none",
                                color: "#ef8c8c",
                                cursor: "pointer",
                                padding: "3px"
                              }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* RESOURCE SUMMARY */}

      <section style={panelStyle}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "17px"
        }}>
          <BriefcaseBusiness size={20} color={COLORS.purple} />

          <h2 style={{
            color: "#f5f3ff",
            fontSize: "17px",
            margin: 0
          }}>
            Resource Summary
          </h2>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "14px"
        }}>
          {[
            ["Available", availableCount, COLORS.available],
            ["High Workload", statusCounts["High Workload"], COLORS.high],
            ["Fully Allocated", statusCounts["Fully Allocated"], COLORS.full],
            ["Overallocated", overallocatedCount, COLORS.over],
            ["Total Projects", projects.length, COLORS.purple],
            ["Total Assignments", allocations.length, COLORS.available]
          ].map(([title, value, color]) => (
            <div key={title}>
              <small style={{ color: "#85819d" }}>{title}</small>
              <h2 style={{
                color,
                margin: "7px 0",
                fontSize: "25px"
              }}>
                {value}
              </h2>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
