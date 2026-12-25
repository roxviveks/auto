export default function AdminStatsBar({ contacts, logs, schedules, waReady }) {
  const sentCount = logs.filter((l) => l.status === "Sent").length;
  const failedCount = logs.filter((l) => l.status === "Failed").length;
  const totalAttempts = sentCount + failedCount;
  const deliveryRate =
    totalAttempts > 0 ? Math.round((sentCount / totalAttempts) * 100) : 100;
  const pendingSchedules = schedules.filter((s) => s.status === "pending").length;

  const cards = [
    {
      label: "Total Registered Contacts",
      value: contacts.length,
      sub: "Across 4 Delhi Centers",
      accent: "#1e2a78",
    },
    {
      label: "Messages Delivered",
      value: sentCount,
      sub: `${deliveryRate}% Delivery Rate`,
      accent: "#15803d",
    },
    {
      label: "Failed Deliveries",
      value: failedCount,
      sub: "Invalid or unreachable numbers",
      accent: "#dc2626",
    },
    {
      label: "Pending Scheduled Jobs",
      value: pendingSchedules,
      sub: waReady ? "Gateway: Online & Ready" : "Gateway: Offline (Scan QR)",
      accent: "#f37021",
    },
  ];

  return (
    <section
      className="stats-bar"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: "1rem",
        marginBottom: "1.35rem",
      }}
    >
      {cards.map((item) => (
        <div
          key={item.label}
          className="stat-card"
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderTop: `4px solid ${item.accent}`,
            borderRadius: "14px",
            padding: "1.05rem 1.2rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.3rem",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)",
          }}
        >
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.4px",
              color: "#64748b",
            }}
          >
            {item.label}
          </span>
          <strong
            style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              color: item.accent,
              lineHeight: 1.2,
            }}
          >
            {item.value}
          </strong>
          <small style={{ fontSize: "0.78rem", color: "#475569", fontWeight: 500 }}>
            {item.sub}
          </small>
        </div>
      ))}
    </section>
  );
}