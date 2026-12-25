import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AutomationPanel({
  waReady,
  qrImage,
  qrCode,
  emailConnected = false,
  emailAddress = "",
  autoReply,
  autoPosterWishes = true,
  schedules = [],
  contacts = [],
  onToggleBot,
  onToggleAutoWishes,
  onRefreshData,
  onDisconnectWhatsApp,
  onDisconnectEmail,
}) {
  const [runningWishes, setRunningWishes] = useState(false);
  const [wishFeedback, setWishFeedback] = useState("");
  const [disconnectingWa, setDisconnectingWa] = useState(false);
  const [disconnectingEmail, setDisconnectingEmail] = useState(false);

  const activeQr = qrImage || qrCode || "";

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
      setWishFeedback("Unable to connect to the backend server on port 5000.");
    } finally {
      setRunningWishes(false);
    }
  };

  const handleDisconnectWa = async () => {
    setDisconnectingWa(true);
    try {
      if (onDisconnectWhatsApp) {
        await onDisconnectWhatsApp();
      } else {
        await fetch(`${API_URL}/whatsapp/logout`, { method: "POST" });
      }
      if (onRefreshData) onRefreshData();
    } catch {
      setWishFeedback("Failed to disconnect WhatsApp. Please check backend.");
    } finally {
      setDisconnectingWa(false);
    }
  };

  const handleDisconnectEmail = async () => {
    setDisconnectingEmail(true);
    try {
      if (onDisconnectEmail) {
        await onDisconnectEmail();
      } else {
        await fetch(`${API_URL}/email/disconnect`, { method: "POST" });
      }
      if (onRefreshData) onRefreshData();
    } catch {
      setWishFeedback("Failed to disconnect Email. Please check backend.");
    } finally {
      setDisconnectingEmail(false);
    }
  };

  return (
    <section className="card">
      <div className="automation-header">
        <div>
          <h2 style={{ margin: 0, fontSize: "1.05rem", color: "#0b1f44" }}>
            Automation & Gateway Connections
          </h2>
          <p className="sub-caption">
            WhatsApp QR, Email status, auto-reply bot & scheduled wishes (IST)
          </p>
        </div>
        <span className={`conn-pill ${waReady ? "connected" : "disconnected"}`}>
          {waReady ? "● WhatsApp Connected" : "○ WhatsApp Disconnected"}
        </span>
      </div>

      {/* WhatsApp Connection / QR Card */}
      {!waReady ? (
        <div
          style={{
            background: "#f8fafc",
            border: "1.5px solid #cbd5e1",
            borderRadius: "14px",
            padding: "1rem",
            textAlign: "center",
            marginBottom: "0.9rem",
          }}
        >
          {activeQr ? (
            <>
              <img
                src={activeQr}
                alt="WhatsApp Link QR"
                style={{
                  width: "180px",
                  height: "180px",
                  borderRadius: "10px",
                  border: "2px solid #1d4ed8",
                  background: "#ffffff",
                  padding: "4px",
                }}
              />
              <p className="sub-caption" style={{ marginTop: "0.5rem" }}>
                Open <strong>WhatsApp Linked Devices</strong> on your phone and
                scan this QR code to connect.
              </p>
            </>
          ) : (
            <p className="sub-caption" style={{ margin: 0 }}>
              Waiting for QR code... Make sure the backend server is running on
              port 5000.
            </p>
          )}
        </div>
      ) : (
        <div
          style={{
            background: "#eff6ff",
            border: "1.5px solid #93c5fd",
            borderRadius: "14px",
            padding: "0.85rem 1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.6rem",
            marginBottom: "0.9rem",
          }}
        >
          <div>
            <strong style={{ fontSize: "0.9rem", color: "#1d4ed8" }}>
              ● WhatsApp Connected & Ready
            </strong>
            <p className="sub-caption" style={{ margin: "0.15rem 0 0" }}>
              Your device is linked for instant posters, messages, and auto-replies.
            </p>
          </div>
          <button
            type="button"
            className="btn-danger"
            disabled={disconnectingWa}
            onClick={handleDisconnectWa}
          >
            {disconnectingWa ? "Disconnecting..." : "Disconnect WhatsApp"}
          </button>
        </div>
      )}

      {/* Email (Gmail) Connection Card */}
      <div
        style={{
          background: emailConnected ? "#eff6ff" : "#f8fafc",
          border: `1.5px solid ${emailConnected ? "#93c5fd" : "#cbd5e1"}`,
          borderRadius: "14px",
          padding: "0.85rem 1rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.6rem",
          marginBottom: "0.9rem",
        }}
      >
        <div>
          <strong
            style={{
              fontSize: "0.88rem",
              color: emailConnected ? "#1d4ed8" : "#334155",
            }}
          >
            {emailConnected ? "● Email Connected" : "○ Email Not Connected"}
          </strong>
          <p className="sub-caption" style={{ margin: "0.15rem 0 0" }}>
            {emailConnected
              ? emailAddress
                ? `Connected account: ${emailAddress}`
                : "Email gateway is active and ready to send."
              : "Configure Gmail credentials in the backend to enable email sending."}
          </p>
        </div>

        {emailConnected && (
          <button
            type="button"
            className="btn-danger"
            disabled={disconnectingEmail}
            onClick={handleDisconnectEmail}
          >
            {disconnectingEmail ? "Disconnecting..." : "Disconnect Email"}
          </button>
        )}
      </div>

      {/* Mode Card 1: 24/7 Bot */}
      <div
        style={{
          background: "#f8fafc",
          border: "1px solid #cbd5e1",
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
          <strong style={{ fontSize: "0.88rem", color: "#0b1f44" }}>
            24/7 Auto-Reply Bot (Coming Soon / Configurable)
          </strong>
          <p className="sub-caption">
            Automatically replies when trainees or volunteers message you
          </p>
        </div>
        <button
          type="button"
          className={autoReply ? "btn-blue" : "btn-outline"}
          onClick={onToggleBot}
        >
          {autoReply ? "Bot: ON" : "Bot: OFF"}
        </button>
      </div>

      {/* Mode Card 2: Automatic Occasion & Birthday Posters */}
      <div
        style={{
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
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
          <strong style={{ fontSize: "0.88rem", color: "#0b1f44" }}>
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
                color: "#1d4ed8",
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
            className={autoPosterWishes ? "btn-blue" : "btn-outline"}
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
            color: "#0b1f44",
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
                  background: "#f8fafc",
                  border: "1px solid #cbd5e1",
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