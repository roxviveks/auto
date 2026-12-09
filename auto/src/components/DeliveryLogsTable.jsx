import { useState } from "react";

export default function DeliveryLogsTable({ logs = [], onClearLogs }) {
  const [expandedIds, setExpandedIds] = useState({});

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
      };
    }
    if (rawPhone.includes("(Gmail)")) {
      return {
        channel: "Gmail",
        contact: rawPhone.replace("(Gmail)", "").trim(),
        bg: "#dbeafe",
        color: "#1e40af",
      };
    }
    if (rawPhone.includes("(SMS)")) {
      return {
        channel: "SMS",
        contact: rawPhone.replace("(SMS)", "").trim(),
        bg: "#ffedd5",
        color: "#c2410c",
      };
    }
    return {
      channel: "Direct",
      contact: rawPhone,
      bg: "#f1f5f9",
      color: "#475569",
    };
  };

  const formatTime = (isoString) => {
    if (!isoString) return "-";
    try {
      const date = new Date(isoString);
      return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return isoString;
    }
  };

  return (
    <section className="card">
      <div className="logs-header-bar">
        <div>
          <h2 style={{ margin: 0, fontSize: "1.05rem", color: "#1e2a78" }}>
            Multi-Channel Delivery Logs ({logs.length})
          </h2>
          <p style={{ margin: "0.15rem 0 0", fontSize: "0.78rem", color: "#64748b" }}>
            WhatsApp, Gmail & SMS delivery report
          </p>
        </div>

        {logs.length > 0 && onClearLogs && (
          <button type="button" className="btn-danger" onClick={onClearLogs}>
            🗑 Clear Logs
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <p className="empty-text">
          No messages dispatched yet. Send a broadcast or test message to see logs here.
        </p>
      ) : (
        <div className="logs-scroll-box">
          <table className="smart-logs-table">
            <thead>
              <tr>
                <th style={{ width: "30%" }}>Recipient & Channel</th>
                <th style={{ width: "52%" }}>Message Preview</th>
                <th style={{ width: "18%" }}>Status & Time</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log, idx) => {
                const key = log.id || idx;
                const { channel, contact, bg, color } = parseChannelInfo(log.phone);
                const fullMsg = String(log.message || "");
                const isLong = fullMsg.length > 105;
                const isExpanded = Boolean(expandedIds[key]);
                const displayedMsg =
                  isLong && !isExpanded ? `${fullMsg.slice(0, 105)}...` : fullMsg;

                return (
                  <tr key={key} className="smart-log-row">
                    {/* 1. Recipient + Channel */}
                    <td className="log-col-recipient">
                      <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                        {log.recipientName}
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "0.12rem" }}>
                        {log.center || "Rajouri Garden"}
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
                            color: color,
                            fontWeight: 700,
                            fontSize: "0.7rem",
                            padding: "0.12rem 0.5rem",
                            borderRadius: "999px",
                          }}
                        >
                          {channel}
                        </span>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: "#334155",
                            wordBreak: "break-all",
                          }}
                        >
                          {contact}
                        </span>
                      </div>
                    </td>

                    {/* 2. Message Preview */}
                    <td className="log-col-message">
                      <div className="log-msg-bubble">
                        {displayedMsg}
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(key)}
                            className="log-read-more-btn"
                          >
                            {isExpanded ? "Show Less ▴" : "Read Full ▾"}
                          </button>
                        )}
                      </div>

                      {log.status === "Failed" && log.error && (
                        <div className="log-error-note">⚠ {log.error}</div>
                      )}
                    </td>

                    {/* 3. Status + Time */}
                    <td className="log-col-status">
                      <span
                        className={
                          log.status === "Sent" ? "status-sent" : "status-failed"
                        }
                      >
                        {log.status}
                      </span>
                      <div className="log-time-text">{formatTime(log.timestamp)}</div>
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