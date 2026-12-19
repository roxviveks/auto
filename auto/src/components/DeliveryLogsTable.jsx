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
        bg: "#eaf5ee",
        color: "#1e7e48",
      };
    }
    if (rawPhone.includes("(Gmail)")) {
      return {
        channel: "Email",
        contact: rawPhone.replace("(Gmail)", "").trim(),
        bg: "#fef3c7",
        color: "#b45309",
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
      bg: "#eef5f0",
      color: "#174b2e",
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
          <h2 style={{ margin: 0, fontSize: "1.05rem" }}>
            Delivery Reports ({logs.length})
          </h2>
          <p className="sub-caption">
            WhatsApp & Email delivery lifecycle tracking
          </p>
        </div>

        {logs.length > 0 && onClearLogs && (
          <button type="button" className="btn-danger" onClick={onClearLogs}>
            Clear Logs
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <p className="empty-text">
          No messages dispatched yet. Send a broadcast or test message to see
          logs here.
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
                const { channel, contact, bg, color } = parseChannelInfo(
                  log.phone
                );
                const fullMsg = String(log.message || "");
                const isLong = fullMsg.length > 105;
                const isExpanded = Boolean(expandedIds[key]);
                const displayedMsg =
                  isLong && !isExpanded
                    ? `${fullMsg.slice(0, 105)}...`
                    : fullMsg;

                return (
                  <tr key={key} className="smart-log-row">
                    <td className="log-col-recipient">
                      <div
                        style={{
                          fontWeight: 700,
                          color: "#113822",
                          fontSize: "0.85rem",
                        }}
                      >
                        {log.recipientName}
                      </div>
                      <div
                        style={{
                          fontSize: "0.74rem",
                          color: "#526b5c",
                          marginTop: "0.12rem",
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
                            color: color,
                            fontWeight: 700,
                            fontSize: "0.7rem",
                            padding: "0.14rem 0.55rem",
                            borderRadius: "999px",
                          }}
                        >
                          {channel}
                        </span>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: "#132a1c",
                            wordBreak: "break-all",
                          }}
                        >
                          {contact}
                        </span>
                      </div>
                    </td>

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

                    <td className="log-col-status">
                      <span
                        className={
                          log.status === "Sent" ? "status-sent" : "status-failed"
                        }
                      >
                        {log.status}
                      </span>
                      <div className="log-time-text">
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