import { useState } from "react";

export default function DeliveryLogsTable({ logs = [], onClearLogs }) {
  const [expandedIds, setExpandedIds] = useState({});
  const [statusFilter, setStatusFilter] = useState("All");
  const [channelFilter, setChannelFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const parseChannelInfo = (rawPhone = "") => {
    if (rawPhone.includes("(WA)")) {
      return {
        channel: "WhatsApp",
        contact: rawPhone.replace("(WA)", "").trim(),
        bg: "#dcfce7",
        color: "#15803d",
        border: "#86efac",
      };
    }
    if (rawPhone.includes("(Gmail)")) {
      return {
        channel: "Email",
        contact: rawPhone.replace("(Gmail)", "").trim(),
        bg: "#dbeafe",
        color: "#1d4ed8",
        border: "#93c5fd",
      };
    }
    if (rawPhone.includes("(SMS)")) {
      return {
        channel: "SMS",
        contact: rawPhone.replace("(SMS)", "").trim(),
        bg: "#ffedd5",
        color: "#c2410c",
        border: "#fdba74",
      };
    }
    return {
      channel: "Direct",
      contact: rawPhone,
      bg: "#f1f5f9",
      color: "#334155",
      border: "#cbd5e1",
    };
  };

  const formatTime = (isoString) => {
    if (!isoString) return "-";
    try {
      const date = new Date(isoString);
      return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return isoString;
    }
  };

  // Summary Stats
  const totalCount = logs.length;
  const sentCount = logs.filter((l) => l.status === "Sent").length;
  const failedCount = logs.filter((l) => l.status === "Failed").length;
  const successRate =
    totalCount > 0 ? Math.round((sentCount / totalCount) * 100) : 0;

  // Filter Logs
  const filteredLogs = logs.filter((log) => {
    const { channel, contact } = parseChannelInfo(log.phone);
    const matchesStatus =
      statusFilter === "All" || log.status === statusFilter;
    const matchesChannel =
      channelFilter === "All" || channel === channelFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(log.recipientName || "").toLowerCase().includes(q) ||
      String(contact || "").toLowerCase().includes(q) ||
      String(log.center || "").toLowerCase().includes(q) ||
      String(log.message || "").toLowerCase().includes(q);
    return matchesStatus && matchesChannel && matchesSearch;
  });

  // Export CSV Report
  const handleExportCsv = () => {
    if (filteredLogs.length === 0) return;
    const headers = [
      "Recipient Name",
      "Center",
      "Channel",
      "Contact",
      "Status",
      "Message",
      "Error",
      "Timestamp",
    ];
    const escapeCsv = (val) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = filteredLogs.map((log) => {
      const { channel, contact } = parseChannelInfo(log.phone);
      return [
        escapeCsv(log.recipientName),
        escapeCsv(log.center || "Vikas Nagar (VNC)"),
        escapeCsv(channel),
        escapeCsv(contact),
        escapeCsv(log.status),
        escapeCsv(log.message),
        escapeCsv(log.error || ""),
        escapeCsv(formatTime(log.timestamp)),
      ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `delivery-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      style={{
        background: "#ffffff",
        border: "1.5px solid #3b82f6",
        borderRadius: "16px",
        padding: "1.25rem",
        boxShadow: "0 8px 24px rgba(15, 43, 107, 0.08)",
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          paddingBottom: "0.95rem",
          borderBottom: "1px solid #e2e8f0",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "1.15rem",
              fontWeight: 800,
              color: "#0f2b6b",
            }}
          >
            Delivery Analytics Report
          </h2>
          <p
            style={{
              margin: "0.18rem 0 0",
              fontSize: "0.8rem",
              color: "#64748b",
            }}
          >
            Official WhatsApp, Email & SMS dispatch log ({filteredLogs.length}{" "}
            shown)
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {filteredLogs.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              style={{
                background: "#1e2a78",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "0.5rem 0.9rem",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Export CSV Report
            </button>
          )}
          {logs.length > 0 && onClearLogs && (
            <button
              type="button"
              onClick={onClearLogs}
              style={{
                background: "#fee2e2",
                color: "#b91c1c",
                border: "1px solid #fca5a5",
                borderRadius: "8px",
                padding: "0.5rem 0.9rem",
                fontSize: "0.78rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Clear Logs
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
          gap: "0.7rem",
          marginBottom: "1rem",
        }}
      >
        {[
          { label: "Total Dispatched", value: totalCount, color: "#1e2a78", bg: "#eff6ff", border: "#bfdbfe" },
          { label: "Delivered (Sent)", value: sentCount, color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0" },
          { label: "Failed", value: failedCount, color: "#b91c1c", bg: "#fef2f2", border: "#fecaca" },
          { label: "Success Rate", value: `${successRate}%`, color: "#0369a1", bg: "#f0f9ff", border: "#bae6fd" },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: stat.bg,
              border: `1px solid ${stat.border}`,
              borderRadius: "10px",
              padding: "0.65rem 0.85rem",
            }}
          >
            <div
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                textTransform: "uppercase",
                color: "#475569",
                letterSpacing: "0.03em",
              }}
            >
              {stat.label}
            </div>
            <div
              style={{
                fontSize: "1.3rem",
                fontWeight: 800,
                color: stat.color,
                marginTop: "0.15rem",
              }}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filters Toolbar */}
      <div
        style={{
          display: "flex",
          gap: "0.6rem",
          flexWrap: "wrap",
          marginBottom: "0.95rem",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          placeholder="Search recipient, phone, email, or message..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: "1 1 220px",
            padding: "0.52rem 0.8rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "0.82rem",
            outline: "none",
          }}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: "0.52rem 0.7rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "#1e293b",
            background: "#f8fafc",
          }}
        >
          <option value="All">Status: All</option>
          <option value="Sent">Sent</option>
          <option value="Failed">Failed</option>
        </select>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          style={{
            padding: "0.52rem 0.7rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "#1e293b",
            background: "#f8fafc",
          }}
        >
          <option value="All">Channel: All</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="Email">Email</option>
          <option value="SMS">SMS</option>
        </select>
      </div>

      {/* Report Table */}
      {filteredLogs.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "2rem 1rem",
            background: "#f8fafc",
            border: "1px dashed #cbd5e1",
            borderRadius: "10px",
            color: "#64748b",
            fontSize: "0.85rem",
          }}
        >
          {logs.length === 0
            ? "No messages dispatched yet. Send a broadcast or test message to generate your delivery report."
            : "No records match your current search or filter criteria."}
        </div>
      ) : (
        <div
          style={{
            overflowX: "auto",
            border: "1px solid #cbd5e1",
            borderRadius: "10px",
            maxHeight: "460px",
            overflowY: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.82rem",
              minWidth: "660px",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#0f2b6b",
                  color: "#ffffff",
                  textAlign: "left",
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                }}
              >
                <th style={{ padding: "0.68rem 0.85rem", width: "28%" }}>
                  Recipient & Channel
                </th>
                <th style={{ padding: "0.68rem 0.85rem", width: "50%" }}>
                  Message Content
                </th>
                <th style={{ padding: "0.68rem 0.85rem", width: "22%" }}>
                  Status & Timestamp
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredLogs.map((log, idx) => {
                const key = log.id || idx;
                const { channel, contact, bg, color, border } =
                  parseChannelInfo(log.phone);
                const fullMsg = String(log.message || "");
                const isLong = fullMsg.length > 105;
                const isExpanded = Boolean(expandedIds[key]);
                const displayedMsg =
                  isLong && !isExpanded
                    ? `${fullMsg.slice(0, 105)}...`
                    : fullMsg;
                const isSent = log.status === "Sent";

                return (
                  <tr
                    key={key}
                    style={{
                      background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                      borderBottom: "1px solid #e2e8f0",
                      verticalAlign: "top",
                    }}
                  >
                    <td style={{ padding: "0.72rem 0.85rem" }}>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "#0f172a",
                          fontSize: "0.85rem",
                        }}
                      >
                        {log.recipientName}
                      </div>
                      <div
                        style={{
                          fontSize: "0.73rem",
                          color: "#64748b",
                          marginTop: "0.1rem",
                        }}
                      >
                        {log.center || "Vikas Nagar (VNC)"}
                        {log.campaign ? ` • ${log.campaign}` : ""}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "0.35rem",
                          marginTop: "0.35rem",
                        }}
                      >
                        <span
                          style={{
                            background: bg,
                            color,
                            border: `1px solid ${border}`,
                            fontWeight: 700,
                            fontSize: "0.68rem",
                            padding: "0.12rem 0.5rem",
                            borderRadius: "999px",
                          }}
                        >
                          {channel}
                        </span>
                        <span
                          style={{
                            fontSize: "0.74rem",
                            color: "#334155",
                            wordBreak: "break-all",
                          }}
                        >
                          {contact}
                        </span>
                      </div>
                    </td>

                    <td style={{ padding: "0.72rem 0.85rem" }}>
                      <div
                        style={{
                          color: "#1e293b",
                          lineHeight: 1.45,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {displayedMsg}
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(key)}
                            style={{
                              marginLeft: "0.4rem",
                              background: "none",
                              border: "none",
                              color: "#1d4ed8",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          >
                            {isExpanded ? "Show Less ▴" : "Read Full ▾"}
                          </button>
                        )}
                      </div>

                      {!isSent && log.error && (
                        <div
                          style={{
                            marginTop: "0.35rem",
                            padding: "0.3rem 0.55rem",
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderRadius: "6px",
                            color: "#b91c1c",
                            fontSize: "0.74rem",
                            fontWeight: 600,
                          }}
                        >
                          Error: {log.error}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: "0.72rem 0.85rem" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "0.18rem 0.65rem",
                          borderRadius: "999px",
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          background: isSent ? "#dcfce7" : "#fee2e2",
                          color: isSent ? "#15803d" : "#b91c1c",
                          border: `1px solid ${isSent ? "#86efac" : "#fca5a5"}`,
                        }}
                      >
                        {isSent ? "● Sent" : "● Failed"}
                      </span>
                      <div
                        style={{
                          fontSize: "0.73rem",
                          color: "#64748b",
                          marginTop: "0.35rem",
                        }}
                      >
                        {formatTime(log.timestamp)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}