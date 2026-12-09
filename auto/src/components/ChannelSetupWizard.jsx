import { useState, useEffect } from "react";
import SakshamLogo from "./SakshamLogo";

const API_URL = "http://localhost:5000/api";

export default function ChannelSetupWizard({
  currentUser,
  initialPage = "whatsapp",
  waReady,
  qrImage,
  emailConnected,
  connectedGmail,
  onEmailConnected,
  onEmailDisconnected,
  onWhatsAppDisconnected,
  onCompleteSetup,
  onLogout,
}) {
  const [activeStep, setActiveStep] = useState(initialPage);
  const [gmailUser, setGmailUser] = useState("");
  const [gmailAppPass, setGmailAppPass] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [removingEmail, setRemovingEmail] = useState(false);
  const [disconnectingWa, setDisconnectingWa] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    setActiveStep(initialPage);
    setStatusMsg({ type: "", text: "" });
  }, [initialPage]);

  const switchStep = (step) => {
    setActiveStep(step);
    setStatusMsg({ type: "", text: "" });
  };

  const handleConnectEmail = async (e) => {
    e.preventDefault();
    if (!gmailUser.trim() || !gmailAppPass.trim()) return;

    setLoadingEmail(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await fetch(`${API_URL}/setup/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gmailUser: gmailUser.trim(),
          gmailAppPass: gmailAppPass.trim(),
        }),
      });
      const data = await res.json();

      if (data.success) {
        setGmailUser("");
        setGmailAppPass("");
        setStatusMsg({ type: "success", text: data.message });
        onEmailConnected(data.gmailUser);
      } else {
        setStatusMsg({
          type: "error",
          text: data.error || "Gmail connection failed. Please check your App Password.",
        });
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Could not connect to the backend server.",
      });
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleRemoveEmail = async () => {
    setRemovingEmail(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await fetch(`${API_URL}/setup/disconnect-email`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setGmailUser("");
        setGmailAppPass("");
        setStatusMsg({
          type: "info",
          text: "Gmail removed. Enter your new Gmail ID and App Password below.",
        });
        onEmailDisconnected();
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Failed to remove Gmail connection.",
      });
    } finally {
      setRemovingEmail(false);
    }
  };

  const handleDisconnectWhatsApp = async () => {
    setDisconnectingWa(true);
    try {
      await fetch(`${API_URL}/setup/disconnect-whatsapp`, { method: "POST" });
      onWhatsAppDisconnected();
    } catch {
      // Ignore network error during disconnect
    } finally {
      setDisconnectingWa(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ffffff",
        padding: "2rem 1rem",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <div style={{ width: "100%", maxWidth: "560px" }}>
        {/* Top Centered Logo & Title */}
        <div style={{ textAlign: "center", marginBottom: "1.35rem" }}>
          <div style={{ display: "inline-flex", justifyContent: "center" }}>
            <SakshamLogo size={58} />
          </div>
          <h1
            style={{
              margin: "0.65rem 0 0.25rem",
              fontSize: "1.55rem",
              fontWeight: 800,
              color: "#1e2a78",
              letterSpacing: "-0.01em",
            }}
          >
            Channel Connection Setup
          </h1>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#64748b", fontWeight: 500 }}>
            Welcome, {currentUser?.fullName} • Manage WhatsApp & Email
          </p>
        </div>

        {/* Two Step Pill Tabs */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
            marginBottom: "1.25rem",
          }}
        >
          {/* Tab 1: WhatsApp */}
          <button
            type="button"
            onClick={() => switchStep("whatsapp")}
            style={{
              padding: "0.72rem 0.9rem",
              borderRadius: "10px",
              border:
                activeStep === "whatsapp"
                  ? "2px solid #1e2a78"
                  : "1.5px solid #93c5fd",
              background:
                activeStep === "whatsapp"
                  ? "#dbeafe"
                  : waReady
                  ? "#dcfce7"
                  : "#f8fafc",
              color: "#0f172a",
              fontWeight: 700,
              fontSize: "0.86rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.45rem",
            }}
          >
            <span>{waReady ? "✅" : "1."}</span>
            <span>{waReady ? "1. WhatsApp Connected" : "Connect WhatsApp"}</span>
          </button>

          {/* Tab 2: Email */}
          <button
            type="button"
            onClick={() => switchStep("email")}
            style={{
              padding: "0.72rem 0.9rem",
              borderRadius: "10px",
              border:
                activeStep === "email"
                  ? "2px solid #1e2a78"
                  : "1.5px solid #93c5fd",
              background:
                activeStep === "email"
                  ? "#dbeafe"
                  : emailConnected
                  ? "#dcfce7"
                  : "#f8fafc",
              color: "#0f172a",
              fontWeight: 700,
              fontSize: "0.86rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.45rem",
            }}
          >
            <span>{emailConnected ? "✅" : "2."}</span>
            <span>{emailConnected ? "2. Email Connected" : "Connect Email"}</span>
          </button>
        </div>

        {/* Main Step Card with Royal Blue Border */}
        <div
          style={{
            background: "#f8fafc",
            border: "2px solid #1e2a78",
            borderRadius: "16px",
            padding: "1.4rem",
            boxShadow: "0 8px 24px rgba(30, 42, 120, 0.08)",
          }}
        >
          {statusMsg.text && (
            <div
              style={{
                padding: "0.65rem 0.9rem",
                borderRadius: "9px",
                marginBottom: "1rem",
                fontSize: "0.82rem",
                fontWeight: 600,
                background: statusMsg.type === "error" ? "#fee2e2" : "#eff6ff",
                color: statusMsg.type === "error" ? "#991b1b" : "#1e2a78",
                border: `1.5px solid ${statusMsg.type === "error" ? "#fca5a5" : "#93c5fd"}`,
              }}
            >
              {statusMsg.text}
            </div>
          )}

          {/* ===================================================== */}
          {/* STEP 1: WHATSAPP CONNECTION                           */}
          {/* ===================================================== */}
          {activeStep === "whatsapp" && (
            <div>
              <h2
                style={{
                  margin: "0 0 0.3rem",
                  fontSize: "1.22rem",
                  fontWeight: 800,
                  color: "#0f172a",
                }}
              >
                Step 1: Connect to WhatsApp
              </h2>
              <p
                style={{
                  margin: "0 0 1.1rem",
                  fontSize: "0.84rem",
                  color: "#475569",
                  lineHeight: 1.45,
                }}
              >
                {waReady
                  ? "Your WhatsApp account is connected and ready to send posters & greetings."
                  : "Scan the QR code from WhatsApp → Linked Devices on your phone."}
              </p>

              {waReady ? (
                <div
                  style={{
                    background: "#dcfce7",
                    border: "1.5px solid #86efac",
                    borderRadius: "12px",
                    padding: "1rem 1.15rem",
                  }}
                >
                  <div
                    style={{
                      color: "#15803d",
                      fontWeight: 700,
                      fontSize: "0.92rem",
                      marginBottom: "0.65rem",
                    }}
                  >
                    • Connected: WhatsApp Engine Active
                  </div>
                  <button
                    type="button"
                    disabled={disconnectingWa}
                    onClick={handleDisconnectWhatsApp}
                    style={{
                      background: "#fee2e2",
                      color: "#dc2626",
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.52rem 0.95rem",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {disconnectingWa
                      ? "Removing..."
                      : "🗑️ Remove / Change WhatsApp"}
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    background: "#ffffff",
                    border: "1.5px solid #93c5fd",
                    borderRadius: "12px",
                    padding: "1.35rem 1rem",
                    textAlign: "center",
                  }}
                >
                  {qrImage ? (
                    <>
                      <img
                        src={qrImage}
                        alt="WhatsApp QR Code"
                        style={{
                          width: "200px",
                          height: "200px",
                          borderRadius: "10px",
                          border: "2px solid #1e2a78",
                          padding: "6px",
                          background: "#ffffff",
                        }}
                      />
                      <p
                        style={{
                          margin: "0.75rem 0 0",
                          fontSize: "0.82rem",
                          color: "#334155",
                          fontWeight: 600,
                        }}
                      >
                        Open WhatsApp → Menu (⋮) → Linked Devices → Link a Device
                      </p>
                    </>
                  ) : (
                    <div
                      style={{
                        padding: "2rem 1rem",
                        fontSize: "0.84rem",
                        color: "#1e2a78",
                        fontWeight: 600,
                      }}
                    >
                      ⏳ Generating WhatsApp QR Code... Please wait.
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Navigation */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "1.35rem",
                  paddingTop: "1rem",
                  borderTop: "1.5px solid #dbeafe",
                  gap: "0.6rem",
                }}
              >
                {onLogout ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    style={{
                      background: "#ffffff",
                      color: "#1e2a78",
                      border: "1.5px solid #93c5fd",
                      borderRadius: "9px",
                      padding: "0.58rem 1rem",
                      fontSize: "0.83rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Logout
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => switchStep("email")}
                  style={{
                    background: "#1e2a78",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "9px",
                    padding: "0.62rem 1.25rem",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Next: Email Setup →
                </button>
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* STEP 2: EMAIL (GMAIL) CONNECTION                      */}
          {/* ===================================================== */}
          {activeStep === "email" && (
            <div>
              <h2
                style={{
                  margin: "0 0 0.3rem",
                  fontSize: "1.22rem",
                  fontWeight: 800,
                  color: "#0f172a",
                }}
              >
                Step 2: Connect to Email (Gmail)
              </h2>
              <p
                style={{
                  margin: "0 0 1rem",
                  fontSize: "0.84rem",
                  color: "#475569",
                  lineHeight: 1.45,
                }}
              >
                {emailConnected
                  ? "Your Gmail ID is connected and ready to send emails & OTPs."
                  : "Enter your Gmail ID and 16-letter Google App Password to send emails & OTPs."}
              </p>

              {/* App Password Info Banner */}
              <div
                style={{
                  background: "#eff6ff",
                  border: "1.5px solid #93c5fd",
                  borderRadius: "10px",
                  padding: "0.75rem 0.95rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.6rem",
                  marginBottom: "1.1rem",
                }}
              >
                <span style={{ fontSize: "0.84rem", color: "#1e3a8a", fontWeight: 500 }}>
                  Need a Google App Password?
                </span>

                <a
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    background: "#1e2a78",
                    color: "#ffffff",
                    padding: "0.5rem 0.9rem",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                  }}
                >
                  <span>🔑 Get App Password Key ↗</span>
                </a>
              </div>

              {emailConnected ? (
                <div
                  style={{
                    background: "#dcfce7",
                    border: "1.5px solid #86efac",
                    borderRadius: "12px",
                    padding: "1rem 1.15rem",
                  }}
                >
                  <div
                    style={{
                      color: "#15803d",
                      fontWeight: 700,
                      fontSize: "0.92rem",
                      marginBottom: "0.65rem",
                      wordBreak: "break-all",
                    }}
                  >
                    • Connected: {connectedGmail}
                  </div>

                  <button
                    type="button"
                    disabled={removingEmail}
                    onClick={handleRemoveEmail}
                    style={{
                      background: "#fee2e2",
                      color: "#dc2626",
                      border: "none",
                      borderRadius: "8px",
                      padding: "0.52rem 0.95rem",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {removingEmail ? "Removing..." : "🗑️ Remove / Change Gmail"}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleConnectEmail}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.95rem",
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        color: "#1e293b",
                        marginBottom: "0.35rem",
                      }}
                    >
                      Organization Gmail ID
                    </label>
                    <input
                      type="email"
                      placeholder="organization@gmail.com"
                      value={gmailUser}
                      onChange={(e) => setGmailUser(e.target.value)}
                      required
                      style={{
                        width: "100%",
                        padding: "0.68rem 0.85rem",
                        borderRadius: "10px",
                        border: "1.5px solid #93c5fd",
                        fontSize: "0.86rem",
                        background: "#ffffff",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.35rem",
                        gap: "0.5rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <label
                        style={{
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          color: "#1e293b",
                        }}
                      >
                        16-Letter Google App Password
                      </label>
                      <a
                        href="https://myaccount.google.com/apppasswords"
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#ea580c",
                          textDecoration: "underline",
                        }}
                      >
                        myaccount.google.com/apppasswords ↗
                      </a>
                    </div>
                    <input
                      type="password"
                      placeholder="xxxx xxxx xxxx xxxx"
                      value={gmailAppPass}
                      onChange={(e) => setGmailAppPass(e.target.value)}
                      required
                      style={{
                        width: "100%",
                        padding: "0.68rem 0.85rem",
                        borderRadius: "10px",
                        border: "1.5px solid #93c5fd",
                        fontSize: "0.86rem",
                        background: "#ffffff",
                        outline: "none",
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loadingEmail}
                    style={{
                      width: "100%",
                      padding: "0.72rem",
                      borderRadius: "10px",
                      border: "none",
                      background: "#1e2a78",
                      color: "#ffffff",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      marginTop: "0.2rem",
                    }}
                  >
                    {loadingEmail ? "Verifying Gmail..." : "Save & Connect Gmail"}
                  </button>
                </form>
              )}

              {/* Bottom Navigation */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "1.35rem",
                  paddingTop: "1rem",
                  borderTop: "1.5px solid #dbeafe",
                  gap: "0.6rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => switchStep("whatsapp")}
                  style={{
                    background: "#ffffff",
                    color: "#1e2a78",
                    border: "1.5px solid #93c5fd",
                    borderRadius: "9px",
                    padding: "0.58rem 1rem",
                    fontSize: "0.83rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  ← Back
                </button>

                <button
                  type="button"
                  onClick={onCompleteSetup}
                  style={{
                    background: "#1e2a78",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "9px",
                    padding: "0.62rem 1.25rem",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Continue to Dashboard →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}