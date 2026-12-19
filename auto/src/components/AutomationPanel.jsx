import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AutomationPanel({
  waReady,
  qrImage,
  autoReply,
  autoPosterWishes = true,
  schedules,
  contacts = [],
  onToggleBot,
  onToggleAutoWishes,
  onRefreshData,
}) {
  const [runningWishes, setRunningWishes] = useState(false);
  const [wishFeedback, setWishFeedback] = useState("");

  const todayMD = (() => {
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${m}-${d}`;
  })();

  const todaysBirthdays = contacts.filter((c) => {
    const dob = String(c.dob || "").trim();
    return (
      dob.endsWith(todayMD) ||
      dob.includes(`-${todayMD}`) ||
      dob.includes(`/${todayMD}`)
    );
  });

  const handleRunAutoWishesNow = async () => {
    setRunningWishes(true);
    setWishFeedback("");
    try {
      const res = await fetch(`${API_URL}/auto-wishes/run-now`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok) {
        setWishFeedback(
          data.sentCount > 0
            ? `Sent ${data.sentCount} automatic poster wish(es) for today.`
            : "No new birthdays or calendar occasions pending for today."
        );
        if (onRefreshData) onRefreshData();
      } else {
        setWishFeedback(data.error || "Could not run auto poster wishes.");
      }
    } catch {
      setWishFeedback("Backend server is offline on port 5000.");
    } finally {
      setRunningWishes(false);
    }
  };

  return (
    <section className="card">
      <div className="automation-header">
        <div>
          <h2 style={{ margin: 0, fontSize: "1.05rem" }}>
            Automation & Scheduled Queue
          </h2>
          <p className="sub-caption">
            Auto-reply bot, birthday & calendar wishes (Asia/Kolkata IST)
          </p>
        </div>
        <span className={`conn-pill ${waReady ? "connected" : "disconnected"}`}>
          {waReady ? "● Connected" : "○ Disconnected"}
        </span>
      </div>

      {!waReady && (
        <div
          style={{
            background: "#fcf9f2",
            border: "1px solid #d8e5dc",
            borderRadius: "14px",
            padding: "1rem",
            textAlign: "center",
            marginBottom: "0.9rem",
          }}
        >
          {qrImage ? (
            <>
              <img
                src={qrImage}
                alt="WhatsApp Link QR"
                style={{
                  width: "170px",
                  height: "170px",
                  borderRadius: "10px",
                  border: "1.5px solid #1e7e48",
                }}
              />
              <p className="sub-caption" style={{ marginTop: "0.5rem" }}>
                Open <strong>WhatsApp Linked Devices</strong> on your phone and
                scan this QR code.
              </p>
            </>
          ) : (
            <p className="sub-caption">
              QR code will appear here automatically once the backend server is
              started.
            </p>
          )}
        </div>
      )}

      {/* Mode Card 1: 24/7 Bot */}
      <div
        style={{
          background: "#f8fbf9",
          border: "1px solid #d8e5dc",
          borderRadius: "14px",
          padding: "0.85rem 1rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.6rem",
        }}
      >
        <div>
          <strong style={{ fontSize: "0.88rem", color: "#113822" }}>
            24/7 Auto-Reply Bot (HI / COURSES / ADDRESS)
          </strong>
          <p className="sub-caption">
            Automatically replies when trainees or volunteers message you
          </p>
        </div>
        <button
          type="button"
          className={autoReply ? "btn-green" : "btn-outline"}
          onClick={onToggleBot}
        >
          {autoReply ? "Bot: ON" : "Bot: OFF"}
        </button>
      </div>

      {/* Mode Card 2: Automatic Occasion & Birthday Posters */}
      <div
        style={{
          background: "#fcf9f2",
          border: "1px solid #e6dcc8",
          borderRadius: "14px",
          padding: "0.85rem 1rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.6rem",
          marginTop: "0.75rem",
        }}
      >
        <div>
          <strong style={{ fontSize: "0.88rem", color: "#113822" }}>
            Automatic Occasion & Birthday Posters (09:00 AM IST)
          </strong>
          <p className="sub-caption">
            Matches Google Calendar holidays, NGO events & DOB (
            {todaysBirthdays.length} birthday today)
          </p>
          {wishFeedback && (
            <p
              className="sub-caption"
              style={{
                color: "#1e7e48",
                fontWeight: 700,
                marginTop: "0.25rem",
              }}
            >
              {wishFeedback}
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
          <button
            type="button"
            className="btn-outline"
            disabled={runningWishes}
            onClick={handleRunAutoWishesNow}
          >
            {runningWishes ? "Syncing..." : "Check & Send Today"}
          </button>
          <button
            type="button"
            className={autoPosterWishes ? "btn-green" : "btn-outline"}
            onClick={onToggleAutoWishes}
          >
            {autoPosterWishes ? "Auto Wishes: ON" : "Auto Wishes: OFF"}
          </button>
        </div>
      </div>

      {/* Scheduled Queue */}
      <div style={{ marginTop: "1rem" }}>
        <h4
          style={{
            margin: "0 0 0.5rem",
            fontSize: "0.85rem",
            color: "#174b2e",
            textTransform: "uppercase",
            letterSpacing: "0.03em",
          }}
        >
          Scheduled Queue ({schedules.length})
        </h4>
        {schedules.length === 0 ? (
          <p className="sub-caption">No scheduled messages in the queue.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {schedules.map((job) => (
              <div
                key={job.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.55rem 0.8rem",
                  background: "#f8fbf9",
                  border: "1px solid #d8e5dc",
                  borderRadius: "10px",
                  fontSize: "0.82rem",
                }}
              >
                <div>
                  <strong>{job.recipients.length} Recipient(s)</strong> •{" "}
                  <span>{new Date(job.sendAt).toLocaleString()}</span>
                </div>
                <span className="badge">{job.status.toUpperCase()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}