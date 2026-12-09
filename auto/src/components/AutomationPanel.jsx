import React, { useState } from "react";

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
    <section className="card automation-card">
      <div className="auto-header">
        <div>
          <h2>WhatsApp Automation Hub</h2>
          <p className="sub-caption">Direct phone link, auto-reply bot & scheduled queue</p>
        </div>
        <span className={waReady ? "status-chip online" : "status-chip offline"}>
          {waReady ? "● Connected" : "○ Disconnected"}
        </span>
      </div>

      {!waReady && (
        <div className="qr-box">
          {qrImage ? (
            <>
              <img src={qrImage} alt="WhatsApp Link QR" className="qr-img" />
              <p>
                Open <strong>WhatsApp Linked Devices</strong> on your phone and scan this QR code.
              </p>
            </>
          ) : (
            <p className="muted-msg">
              Frontend UI is active. QR code will appear here automatically once the backend server is started.
            </p>
          )}
        </div>
      )}

      <div className="bot-control-row">
        <div>
          <strong>24/7 Auto-Reply Bot (HI / COURSES / ADDRESS)</strong>
          <p className="sub-caption">Automatically replies when trainees or volunteers message you</p>
        </div>
        <button
          type="button"
          className={autoReply ? "btn-green" : "btn-outline"}
          onClick={onToggleBot}
        >
          {autoReply ? "Bot: ON" : "Bot: OFF"}
        </button>
      </div>

      <div className="bot-control-row" style={{ marginTop: "0.75rem" }}>
        <div>
          <strong>Google Calendar + Birthday Auto Posters (09:00 AM IST)</strong>
          <p className="sub-caption">
            Matches Google Calendar holidays, NGO planned events & DOB ({todaysBirthdays.length} birthday today)
          </p>
          {wishFeedback && (
            <p
              className="sub-caption"
              style={{ color: "#1d4ed8", fontWeight: 600, marginTop: "0.25rem" }}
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

      <div className="schedule-section">
        <h4>Scheduled Auto-Messages ({schedules.length})</h4>
        {schedules.length === 0 ? (
          <p className="sub-caption">No scheduled messages in the queue.</p>
        ) : (
          <ul className="schedule-list">
            {schedules.map((job) => (
              <li key={job.id}>
                <div>
                  <strong>{job.recipients.length} Recipient(s)</strong> •{" "}
                  <span>{new Date(job.sendAt).toLocaleString()}</span>
                </div>
                <span className={job.status === "sent" ? "badge badge-volunteer" : "badge badge-trainee"}>
                  {job.status.toUpperCase()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}