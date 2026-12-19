import { useState, useMemo } from "react";

const CENTER_META = [
  {
    code: "VNC",
    name: "Vikas Nagar",
    color: "#1e7e48",
  },
  {
    code: "RNC",
    name: "Raghubir Nagar",
    color: "#174b2e",
  },
  {
    code: "SPK",
    name: "Dwarka",
    color: "#f37b21",
  },
  {
    code: "NC",
    name: "Nangloi",
    color: "#2d9d5f",
  },
];

const ROLE_META = [
  { key: "Students", label: "Students", color: "#1e7e48" },
  { key: "Teacher", label: "Teachers", color: "#f37b21" },
  { key: "Staff", label: "Staff", color: "#174b2e" },
  { key: "Leader", label: "Leaders", color: "#eab308" },
];

export default function Analytics3DCharts({ contacts = [], logs = [] }) {
  const [hoveredCenter, setHoveredCenter] = useState(null);
  const [hoveredRole, setHoveredRole] = useState(null);

  // Center-wise counts
  const centerStats = useMemo(() => {
    const items = CENTER_META.map((c) => {
      const count = contacts.filter((m) => {
        const val = String(m.center || "").toUpperCase();
        return val.includes(c.code) || val.includes(c.name.toUpperCase());
      }).length;
      return { ...c, count };
    });

    const maxCount = Math.max(...items.map((i) => i.count), 1);
    const total = contacts.length || 1;

    return items.map((item) => ({
      ...item,
      heightPct:
        item.count === 0
          ? 6
          : Math.max(14, Math.round((item.count / maxCount) * 100)),
      sharePct: contacts.length > 0 ? Math.round((item.count / total) * 100) : 0,
    }));
  }, [contacts]);

  // Role-wise counts for 2D Donut
  const roleStats = useMemo(() => {
    const total = contacts.length;
    const raw = ROLE_META.map((r) => {
      const count = contacts.filter(
        (m) => String(m.role || "Students").toLowerCase() === r.key.toLowerCase()
      ).length;
      return { ...r, count };
    });

    const safeTotal = total || 1;
    let cumulative = 0;

    return raw.map((item) => {
      const pct = total > 0 ? (item.count / safeTotal) * 100 : 25;
      const start = cumulative;
      cumulative += pct;
      return {
        ...item,
        pct: total > 0 ? Math.round(pct) : 0,
        startDeg: (start / 100) * 360,
        endDeg: (cumulative / 100) * 360,
      };
    });
  }, [contacts]);

  // Delivery stats
  const deliveryStats = useMemo(() => {
    const sent = logs.filter((l) =>
      String(l.status || "").toLowerCase().includes("sent")
    ).length;
    const failed = logs.length - sent;
    const rate = logs.length > 0 ? Math.round((sent / logs.length) * 100) : 100;
    return { sent, failed, total: logs.length, rate };
  }, [logs]);

  // Conic gradient for flat 2D Donut
  const donutGradient = useMemo(() => {
    if (contacts.length === 0) {
      return "conic-gradient(#d8e5dc 0deg 360deg)";
    }
    const stops = roleStats
      .filter((r) => r.count > 0)
      .map((r) => `${r.color} ${r.startDeg}deg ${r.endDeg}deg`);
    return stops.length > 0
      ? `conic-gradient(${stops.join(", ")})`
      : "conic-gradient(#d8e5dc 0deg 360deg)";
  }, [roleStats, contacts.length]);

  return (
    <section
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
        gap: "1.2rem",
        marginBottom: "1.25rem",
      }}
    >
      {/* =================================================================== */}
      {/* CARD 1: CLEAN 2D BAR CHART — DELHI TRAINING CENTERS                 */}
      {/* =================================================================== */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #d8e5dc",
          borderRadius: "18px",
          padding: "1.25rem 1.35rem",
          boxShadow: "0 4px 14px rgba(17, 56, 34, 0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "1rem",
            gap: "0.5rem",
          }}
        >
          <div>
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: "#1e7e48",
                textTransform: "uppercase",
              }}
            >
              CENTER ANALYTICS
            </span>
            <h3
              style={{
                margin: "0.15rem 0 0",
                fontSize: "1.05rem",
                fontWeight: 800,
                color: "#113822",
              }}
            >
              Center-Wise Strength
            </h3>
          </div>

          <span
            style={{
              background: "#eaf5ee",
              color: "#174b2e",
              border: "1px solid #bfe0cb",
              padding: "0.28rem 0.65rem",
              borderRadius: "999px",
              fontSize: "0.75rem",
              fontWeight: 700,
            }}
          >
            Total: {contacts.length}
          </span>
        </div>

        {/* Clean 2D Vertical Bar Chart */}
        <div
          style={{
            position: "relative",
            height: "205px",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            padding: "1.5rem 0.75rem 0.75rem",
            borderRadius: "14px",
            background: "#f8fbf9",
            border: "1px solid #d8e5dc",
          }}
        >
          {/* Horizontal Dashed Grid Lines */}
          {[32, 64, 96].map((offset) => (
            <div
              key={offset}
              style={{
                position: "absolute",
                left: "12px",
                right: "12px",
                bottom: `${46 + offset}px`,
                borderTop: "1px dashed #d8e5dc",
                pointerEvents: "none",
              }}
            />
          ))}

          {centerStats.map((c) => {
            const isHovered = hoveredCenter === c.code;
            const barPx = Math.round((c.heightPct / 100) * 118);

            return (
              <div
                key={c.code}
                onMouseEnter={() => setHoveredCenter(c.code)}
                onMouseLeave={() => setHoveredCenter(null)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  position: "relative",
                  zIndex: 2,
                  cursor: "pointer",
                }}
              >
                {/* Count Badge */}
                <div
                  style={{
                    marginBottom: "6px",
                    background: isHovered ? "#174b2e" : "#ffffff",
                    color: isHovered ? "#ffffff" : "#174b2e",
                    border: "1px solid #bfe0cb",
                    borderRadius: "8px",
                    padding: "0.18rem 0.48rem",
                    fontSize: "0.73rem",
                    fontWeight: 800,
                    whiteSpace: "nowrap",
                    transition: "all 0.2s ease",
                  }}
                >
                  {c.count} ({c.sharePct}%)
                </div>

                {/* Flat 2D Bar */}
                <div
                  style={{
                    width: "44px",
                    height: `${barPx}px`,
                    background: c.color,
                    borderRadius: "8px 8px 3px 3px",
                    opacity: isHovered ? 0.9 : 1,
                    transition: "height 0.4s ease, opacity 0.2s ease",
                  }}
                />

                {/* Center Label */}
                <div style={{ marginTop: "8px", textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      color: "#113822",
                    }}
                  >
                    {c.code}
                  </div>
                  <div
                    style={{
                      fontSize: "0.67rem",
                      fontWeight: 600,
                      color: "#526b5c",
                    }}
                  >
                    {c.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* CARD 2: CLEAN 2D ROLE DONUT & DELIVERY HEALTH                       */}
      {/* =================================================================== */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #d8e5dc",
          borderRadius: "18px",
          padding: "1.25rem 1.35rem",
          boxShadow: "0 4px 14px rgba(17, 56, 34, 0.05)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "0.75rem",
          }}
        >
          <div>
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: "#1e7e48",
                textTransform: "uppercase",
              }}
            >
              AUDIENCE BREAKDOWN
            </span>
            <h3
              style={{
                margin: "0.15rem 0 0",
                fontSize: "1.05rem",
                fontWeight: 800,
                color: "#113822",
              }}
            >
              Audience Roles & Delivery Health
            </h3>
          </div>

          <span
            style={{
              background: "#eaf5ee",
              color: "#1e7e48",
              border: "1px solid #bfe0cb",
              padding: "0.28rem 0.65rem",
              borderRadius: "999px",
              fontSize: "0.75rem",
              fontWeight: 700,
            }}
          >
            {deliveryStats.rate}% Delivered
          </span>
        </div>

        {/* Flat 2D Donut + Legend */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            flexWrap: "wrap",
            gap: "1.1rem",
            padding: "0.4rem 0",
          }}
        >
          {/* 2D Donut Ring */}
          <div
            style={{
              width: "148px",
              height: "148px",
              borderRadius: "50%",
              background: donutGradient,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: "88px",
                height: "88px",
                borderRadius: "50%",
                background: "#ffffff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid #e7f0ea",
              }}
            >
              <strong
                style={{
                  fontSize: "1.18rem",
                  fontWeight: 800,
                  color: "#113822",
                  lineHeight: 1.1,
                }}
              >
                {hoveredRole ? hoveredRole.count : contacts.length}
              </strong>
              <span
                style={{
                  fontSize: "0.67rem",
                  fontWeight: 700,
                  color: "#526b5c",
                }}
              >
                {hoveredRole ? hoveredRole.label : "Members"}
              </span>
            </div>
          </div>

          {/* Interactive Role Legend */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.48rem",
              minWidth: "165px",
              flex: 1,
            }}
          >
            {roleStats.map((r) => {
              const active = hoveredRole?.key === r.key;
              return (
                <div
                  key={r.key}
                  onMouseEnter={() => setHoveredRole(r)}
                  onMouseLeave={() => setHoveredRole(null)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.42rem 0.65rem",
                    borderRadius: "10px",
                    background: active ? "#eaf5ee" : "#f8fbf9",
                    border: active ? "1px solid #1e7e48" : "1px solid #d8e5dc",
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span
                      style={{
                        width: "10px",
                        height: "10px",
                        borderRadius: "50%",
                        background: r.color,
                        display: "inline-block",
                      }}
                    />
                    <span
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        color: "#132a1c",
                      }}
                    >
                      {r.label}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 800,
                      color: "#174b2e",
                    }}
                  >
                    {r.count} ({r.pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Delivery Summary */}
        <div
          style={{
            marginTop: "0.75rem",
            paddingTop: "0.65rem",
            borderTop: "1px dashed #d8e5dc",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.76rem",
            color: "#526b5c",
            fontWeight: 600,
          }}
        >
          <span>
            Sent Logs:{" "}
            <strong style={{ color: "#1e7e48" }}>{deliveryStats.sent}</strong>
          </span>
          <span>
            Failed:{" "}
            <strong style={{ color: "#dc2626" }}>{deliveryStats.failed}</strong>
          </span>
          <span>
            Total Dispatched:{" "}
            <strong style={{ color: "#113822" }}>{deliveryStats.total}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}