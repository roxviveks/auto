import { useState, useEffect } from "react";
import SakshamLogo from "./SakshamLogo";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function ChannelSetupWizard({
  currentUser,
  user,
  initialPage,
  waReady,
  qrImage,
  qrCode,
  emailConnected,
  connectedGmail,
  emailStatus,
  onEmailConnected,
  onDisconnectWhatsApp,
  onDisconnectEmail,
  onCompleteSetup,
}) {
  const activeUser = currentUser || user;
  const isEmailConfigured = Boolean(emailConnected || emailStatus?.configured);
  const activeGmailUser = connectedGmail || emailStatus?.user || "";

  const [step, setStep] = useState(initialPage || "whatsapp");
  const [emailProvider, setEmailProvider] = useState("gmail");
  const [gmailUser, setGmailUser] = useState(activeGmailUser);
  const [gmailAppPass, setGmailAppPass] = useState("");
  const [smtpHost, setSmtpHost] = useState("mail.sakshambharti.org");
  const [smtpPort, setSmtpPort] = useState("465");
  const [apiProvider, setApiProvider] = useState("brevo");
  const [emailApiKey, setEmailApiKey] = useState("");
  const [senderName, setSenderName] = useState("Saksham Bharti");

  const [loadingEmail, setLoadingEmail] = useState(false);
  const [disconnectingWa, setDisconnectingWa] = useState(false);
  const [disconnectingEmail, setDisconnectingEmail] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [waRefreshTick, setWaRefreshTick] = useState(0);
  const [localQr, setLocalQr] = useState("");

  const displayQr = qrImage || qrCode || localQr || "";

  useEffect(() => {
    if (initialPage) {
      setStep(initialPage);
      setFeedback({ type: "", text: "" });
    }
  }, [initialPage]);

  useEffect(() => {
    if (activeGmailUser && !gmailUser) {
      setGmailUser(activeGmailUser);
    }
  }, [activeGmailUser]);

  const handleEmailInputChange = (val) => {
    setGmailUser(val);
    const lower = val.trim().toLowerCase();
    if (
      lower.includes("@") &&
      !lower.endsWith("@gmail.com") &&
      !lower.endsWith("@googlemail.com")
    ) {
      const domainPart = lower.split("@")[1];
      if (domainPart && emailProvider === "gmail") {
        setEmailProvider("custom_smtp");
        setSmtpHost(`mail.${domainPart}`);
      }
    }
  };

  useEffect(() => {
    if (waReady && step === "whatsapp" && initialPage !== "whatsapp") {
      const timer = setTimeout(() => {
        setStep("email");
        setFeedback({ type: "", text: "" });
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [waReady, step, initialPage]);

  const switchStep = (targetStep) => {
    setStep(targetStep);
    setFeedback({ type: "", text: "" });
  };

  const handleRefreshQr = async () => {
    setWaRefreshTick((t) => t + 1);
    setFeedback({
      type: "info",
      text: "Refreshing WhatsApp QR status from server...",
    });
    try {
      const res = await fetch(`${API_URL}/status`);
      if (res.ok) {
        const data = await res.json();
        if (data.waReady || data.whatsappReady) {
          setLocalQr("");
          setFeedback({ type: "success", text: "WhatsApp is already connected!" });
        } else if (data.qr || data.qrCode || data.qrImage) {
          setLocalQr(data.qrImage || data.qrCode || data.qr || "");
          setFeedback({ type: "", text: "" });
        } else {
          setFeedback({
            type: "info",
            text: "Server is initializing WhatsApp session. Please wait 5-10 seconds...",
          });
        }
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: `Backend error: ${err.message}. Check that port 5000 is running.`,
      });
    }
  };

  const handleDisconnectWa = async () => {
    setDisconnectingWa(true);
    setFeedback({ type: "", text: "" });
    try {
      if (onDisconnectWhatsApp) {
        await onDisconnectWhatsApp();
      } else {
        await fetch(`${API_URL}/whatsapp/logout`, { method: "POST" });
      }
      setLocalQr("");
      setFeedback({ type: "info", text: "WhatsApp disconnected. Scan QR to reconnect." });
    } catch {
      setFeedback({ type: "error", text: "Failed to disconnect WhatsApp." });
    } finally {
      setDisconnectingWa(false);
    }
  };

  const handleDisconnectEmail = async () => {
    setDisconnectingEmail(true);
    setFeedback({ type: "", text: "" });
    try {
      if (onDisconnectEmail) {
        await onDisconnectEmail();
      } else {
        await fetch(`${API_URL}/email/disconnect`, { method: "POST" });
      }
      setGmailUser("");
      setFeedback({ type: "info", text: "Email disconnected successfully." });
    } catch {
      setFeedback({ type: "error", text: "Failed to disconnect Email." });
    } finally {
      setDisconnectingEmail(false);
    }
  };

  const handleConnectEmail = async (e) => {
    e.preventDefault();
    if (!gmailUser.trim()) return;

    if (emailProvider === "api_key" && !emailApiKey.trim()) return;
    if (emailProvider !== "api_key" && !gmailAppPass.trim()) return;

    setLoadingEmail(true);
    setFeedback({ type: "", text: "" });

    try {
      const payload = {
        provider: emailProvider,
        user: gmailUser.trim(),
        gmailUser: gmailUser.trim(),
        senderName: senderName.trim() || "Saksham Bharti",
        appPassword: gmailAppPass.trim(),
        gmailPass: gmailAppPass.trim(),
        smtpHost: smtpHost.trim(),
        smtpPort: Number(smtpPort) || 465,
        apiProvider,
        apiKey: emailApiKey.trim(),
      };

      const res = await fetch(`${API_URL}/settings/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          `Server returned HTTP ${res.status} (non-JSON). Check '/api/settings/email' route in backnd/server.js.`
        );
      }

      if (res.ok && (data.success || data.emailConnected || data.emailConfigured)) {
        setGmailAppPass("");
        setEmailApiKey("");
        if (onEmailConnected) {
          onEmailConnected(gmailUser.trim());
        }
        setFeedback({
          type: "success",
          text: `${
            emailProvider === "gmail" ? "Gmail" : "Domain Email"
          } (${gmailUser.trim()}) connected successfully!`,
        });
      } else {
        setFeedback({
          type: "error",
          text:
            data.error ||
            data.message ||
            `HTTP ${res.status}: Invalid Email credentials or SMTP settings.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not reach backend server on port 5000.",
      });
    } finally {
      setLoadingEmail(false);
    }
  };

  const fieldLabel = {
    display: "block",
    fontSize: "0.75rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    color: "#0F2B6B",
    marginBottom: "0.28rem",
  };

  const primaryBlueBtn = {
    background: "linear-gradient(135deg, #0F2B6B 0%, #1D4ED8 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "999px",
    padding: "0.72rem 1.35rem",
    fontWeight: 700,
    fontSize: "0.86rem",
    cursor: loadingEmail ? "not-allowed" : "pointer",
    opacity: loadingEmail ? 0.75 : 1,
    boxShadow: "0 8px 18px rgba(15, 43, 107, 0.24)",
    transition: "all 0.2s ease",
  };

  const outlineBlueBtn = {
    background: "#ffffff",
    color: "#0F2B6B",
    border: "1.5px solid #B8CCF4",
    borderRadius: "999px",
    padding: "0.66rem 1.2rem",
    fontWeight: 700,
    fontSize: "0.84rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
  };

  const dangerBtn = {
    background: "#fee2e2",
    color: "#991b1b",
    border: "1.5px solid #fca5a5",
    borderRadius: "999px",
    padding: "0.45rem 0.95rem",
    fontWeight: 700,
    fontSize: "0.78rem",
    cursor: "pointer",
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "0.68rem 0.9rem",
    borderRadius: "12px",
    border: "1.5px solid #CBD8F0",
    background: "#F8FAFF",
    color: "#0A1F4D",
    fontSize: "0.88rem",
    fontWeight: 600,
    outline: "none",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #07193D 0%, #0F2B6B 52%, #1D4ED8 100%)",
        padding: "2rem 1rem",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ width: "100%", maxWidth: "640px" }}>
        {/* Top Header */}
        <div style={{ textAlign: "center", marginBottom: "1.35rem" }}>
          <div
            style={{
              display: "inline-flex",
              justifyContent: "center",
              background: "#ffffff",
              borderRadius: "50%",
              padding: "4px",
              border: "2.5px solid #F37B21",
              boxShadow: "0 10px 24px rgba(0, 0, 0, 0.28)",
            }}
          >
            <SakshamLogo size={56} />
          </div>
          <h1
            style={{
              margin: "0.7rem 0 0.25rem",
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            Welcome, {activeUser?.fullName || activeUser?.username || "Admin"}!
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "0.86rem",
              color: "#CBD8F7",
              fontWeight: 600,
            }}
          >
            Connect your WhatsApp & Official Email before opening the dashboard
          </p>
        </div>

        {/* Main Card */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: "24px",
            padding: "1.65rem",
            boxShadow: "0 20px 44px rgba(4, 15, 40, 0.35)",
          }}
        >
          {/* Stepper Bar */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.65rem",
              marginBottom: "1.25rem",
            }}
          >
            <button
              type="button"
              onClick={() => switchStep("whatsapp")}
              style={{
                padding: "0.68rem 0.85rem",
                borderRadius: "999px",
                border:
                  step === "whatsapp"
                    ? "1.5px solid #1D4ED8"
                    : "1px solid #DCE4F2",
                background:
                  step === "whatsapp"
                    ? "#EEF4FF"
                    : waReady
                    ? "#F4F8FF"
                    : "#F8FAFF",
                color: "#0A1F4D",
                fontWeight: 700,
                fontSize: "0.82rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.45rem",
              }}
            >
              <span>{waReady ? "✅" : "1."}</span>
              <span>WhatsApp QR Setup</span>
            </button>

            <button
              type="button"
              onClick={() => switchStep("email")}
              style={{
                padding: "0.68rem 0.85rem",
                borderRadius: "999px",
                border:
                  step === "email"
                    ? "1.5px solid #1D4ED8"
                    : "1px solid #DCE4F2",
                background:
                  step === "email"
                    ? "#EEF4FF"
                    : isEmailConfigured
                    ? "#F4F8FF"
                    : "#F8FAFF",
                color: "#0A1F4D",
                fontWeight: 700,
                fontSize: "0.82rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.45rem",
              }}
            >
              <span>{isEmailConfigured ? "✅" : "2."}</span>
              <span>Email / Domain Setup</span>
            </button>
          </div>

          {feedback.text && (
            <div
              style={{
                padding: "0.72rem 0.95rem",
                borderRadius: "12px",
                marginBottom: "1rem",
                fontSize: "0.82rem",
                fontWeight: 600,
                background:
                  feedback.type === "error"
                    ? "#fee2e2"
                    : feedback.type === "success"
                    ? "#E5EFFE"
                    : "#EEF4FF",
                color:
                  feedback.type === "error"
                    ? "#991b1b"
                    : feedback.type === "success"
                    ? "#1D4ED8"
                    : "#0F2B6B",
              }}
            >
              {feedback.text}
            </div>
          )}

          {/* STEP 1: WHATSAPP QR */}
          {step === "whatsapp" && (
            <div style={{ textAlign: "center" }}>
              <h2
                style={{
                  margin: "0 0 0.35rem",
                  fontSize: "1.12rem",
                  color: "#0A1F4D",
                }}
              >
                Step 1: Link Official WhatsApp Number
              </h2>
              <p
                style={{
                  margin: "0 0 1.1rem",
                  fontSize: "0.83rem",
                  color: "#54688D",
                }}
              >
                Open WhatsApp on your phone → <strong>Linked Devices</strong> →
                Scan the QR code below.
              </p>

              {waReady ? (
                <div
                  style={{
                    background: "#EEF4FF",
                    border: "1px solid #C7D7F7",
                    borderRadius: "16px",
                    padding: "1.35rem",
                    marginBottom: "1.1rem",
                  }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: "0.3rem" }}>
                    ✅
                  </div>
                  <strong style={{ color: "#1D4ED8", fontSize: "1rem" }}>
                    WhatsApp Gateway Connected & Online!
                  </strong>
                  <p
                    style={{
                      margin: "0.3rem 0 0.9rem",
                      fontSize: "0.82rem",
                      color: "#0F2B6B",
                    }}
                  >
                    You can now proceed to Step 2 (Email Setup) or return to the
                    dashboard.
                  </p>
                  <button
                    type="button"
                    disabled={disconnectingWa}
                    onClick={handleDisconnectWa}
                    style={dangerBtn}
                  >
                    {disconnectingWa ? "Disconnecting..." : "Disconnect WhatsApp"}
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    background: "#F4F8FF",
                    border: "1.5px dashed #1D4ED8",
                    borderRadius: "18px",
                    padding: "1.2rem",
                    marginBottom: "1.1rem",
                  }}
                >
                  {displayQr ? (
                    <>
                      <img
                        key={waRefreshTick}
                        src={displayQr}
                        alt="WhatsApp Link QR Code"
                        style={{
                          width: "210px",
                          height: "210px",
                          borderRadius: "14px",
                          border: "2px solid #1D4ED8",
                          background: "#ffffff",
                          padding: "6px",
                        }}
                      />
                      <p
                        style={{
                          margin: "0.65rem 0 0",
                          fontSize: "0.78rem",
                          color: "#0F2B6B",
                          fontWeight: 700,
                        }}
                      >
                        Scan this QR code with your organization WhatsApp
                      </p>
                    </>
                  ) : (
                    <div style={{ padding: "1.5rem 0.5rem" }}>
                      <p
                        style={{
                          margin: "0 0 0.7rem",
                          fontSize: "0.85rem",
                          color: "#54688D",
                          fontWeight: 600,
                        }}
                      >
                        Waiting for WhatsApp QR from backend server...
                      </p>
                      <button
                        type="button"
                        onClick={handleRefreshQr}
                        style={primaryBlueBtn}
                      >
                        Refresh QR Status
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.6rem",
                }}
              >
                <button
                  type="button"
                  onClick={onCompleteSetup}
                  style={outlineBlueBtn}
                >
                  Back to Dashboard
                </button>

                <button
                  type="button"
                  onClick={() => switchStep("email")}
                  style={primaryBlueBtn}
                >
                  Next: Email Setup →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: EMAIL / DOMAIN SETUP */}
          {step === "email" && (
            <div>
              <h2
                style={{
                  margin: "0 0 0.3rem",
                  fontSize: "1.12rem",
                  color: "#0A1F4D",
                }}
              >
                Step 2: Connect Official Email Gateway
              </h2>
              <p
                style={{
                  margin: "0 0 1rem",
                  fontSize: "0.82rem",
                  color: "#54688D",
                }}
              >
                Connect Gmail or your custom domain email (
                <code>@sakshambharti.org</code>) for automated event &
                birthday posters.
              </p>

              {isEmailConfigured && (
                <div
                  style={{
                    background: "#EEF4FF",
                    border: "1px solid #C7D7F7",
                    borderRadius: "14px",
                    padding: "0.75rem 1rem",
                    marginBottom: "1rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "0.83rem",
                    color: "#1D4ED8",
                    fontWeight: 700,
                    gap: "0.5rem",
                    flexWrap: "wrap",
                  }}
                >
                  <span>✅ Connected: {activeGmailUser}</span>
                  <button
                    type="button"
                    disabled={disconnectingEmail}
                    onClick={handleDisconnectEmail}
                    style={dangerBtn}
                  >
                    {disconnectingEmail ? "Disconnecting..." : "Disconnect Email"}
                  </button>
                </div>
              )}

              {/* Provider Selector Pills */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "0.4rem",
                  background: "#EEF4FF",
                  padding: "0.3rem",
                  borderRadius: "999px",
                  marginBottom: "1rem",
                }}
              >
                {[
                  { id: "gmail", label: "Google Gmail" },
                  { id: "custom_smtp", label: "@sakshambharti SMTP" },
                  { id: "api_key", label: "Domain API Key" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEmailProvider(tab.id)}
                    style={{
                      padding: "0.48rem 0.4rem",
                      borderRadius: "999px",
                      border: "none",
                      background:
                        emailProvider === tab.id ? "#1D4ED8" : "transparent",
                      color:
                        emailProvider === tab.id ? "#ffffff" : "#0F2B6B",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      cursor: "pointer",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {emailProvider === "gmail" && (
                <div
                  style={{
                    background: "#F4F8FF",
                    border: "1px solid #DCE4F2",
                    borderRadius: "14px",
                    padding: "0.7rem 0.9rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.6rem",
                    marginBottom: "1rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.8rem",
                      color: "#0F2B6B",
                      fontWeight: 600,
                    }}
                  >
                    Need a 16-letter Google App Password?
                  </span>
                  <a
                    href="https://myaccount.google.com/apppasswords"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      ...primaryBlueBtn,
                      padding: "0.44rem 0.95rem",
                      fontSize: "0.76rem",
                      textDecoration: "none",
                      display: "inline-block",
                    }}
                  >
                    Get App Password ↗
                  </a>
                </div>
              )}

              {emailProvider === "custom_smtp" && (
                <div
                  style={{
                    background: "#F4F8FF",
                    border: "1px solid #DCE4F2",
                    borderRadius: "14px",
                    padding: "0.7rem 0.9rem",
                    fontSize: "0.8rem",
                    color: "#0F2B6B",
                    marginBottom: "1rem",
                  }}
                >
                  <strong>Custom Domain Email (@sakshambharti.org):</strong>{" "}
                  Enter your webmail address, email password, and SMTP Host
                  (e.g., <code>mail.sakshambharti.org</code>).
                </div>
              )}

              {emailProvider === "api_key" && (
                <div
                  style={{
                    background: "#F4F8FF",
                    border: "1px solid #DCE4F2",
                    borderRadius: "14px",
                    padding: "0.7rem 0.9rem",
                    fontSize: "0.8rem",
                    color: "#0F2B6B",
                    marginBottom: "1rem",
                  }}
                >
                  <strong>Domain Email API Key:</strong> Use your verified
                  sender address (e.g., <code>info@sakshambharti.org</code>)
                  with your Brevo, Resend, or SendGrid API Key.
                </div>
              )}

              <form
                onSubmit={handleConnectEmail}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      emailProvider === "gmail" ? "1fr" : "1.3fr 1fr",
                    gap: "0.65rem",
                  }}
                >
                  <div>
                    <label style={fieldLabel}>
                      {emailProvider === "gmail"
                        ? "Organization Gmail ID"
                        : "Official Domain Email ID"}
                    </label>
                    <input
                      type="email"
                      style={inputStyle}
                      placeholder={
                        emailProvider === "gmail"
                          ? "sakshambharti@gmail.com"
                          : "info@sakshambharti.org"
                      }
                      value={gmailUser}
                      onChange={(e) => handleEmailInputChange(e.target.value)}
                      required
                    />
                  </div>

                  {emailProvider !== "gmail" && (
                    <div>
                      <label style={fieldLabel}>Display Sender Name</label>
                      <input
                        type="text"
                        style={inputStyle}
                        placeholder="Saksham Bharti"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {emailProvider === "custom_smtp" && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr",
                      gap: "0.65rem",
                    }}
                  >
                    <div>
                      <label style={fieldLabel}>SMTP Server Host</label>
                      <input
                        type="text"
                        style={inputStyle}
                        placeholder="mail.sakshambharti.org"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <label style={fieldLabel}>SMTP Port</label>
                      <select
                        style={inputStyle}
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(e.target.value)}
                      >
                        <option value="465">465 (SSL)</option>
                        <option value="587">587 (TLS)</option>
                      </select>
                    </div>
                  </div>
                )}

                {emailProvider === "api_key" && (
                  <div>
                    <label style={fieldLabel}>Email API Provider</label>
                    <select
                      style={inputStyle}
                      value={apiProvider}
                      onChange={(e) => setApiProvider(e.target.value)}
                    >
                      <option value="brevo">Brevo (Sendinblue) API</option>
                      <option value="resend">Resend API</option>
                      <option value="sendgrid">SendGrid API</option>
                    </select>
                  </div>
                )}

                <div>
                  <label style={fieldLabel}>
                    {emailProvider === "gmail"
                      ? "16-Letter Google App Password"
                      : emailProvider === "custom_smtp"
                      ? "Domain Email Password / SMTP Key"
                      : "API Secret Key"}
                  </label>
                  <input
                    type="password"
                    style={inputStyle}
                    placeholder={
                      emailProvider === "gmail"
                        ? "xxxx xxxx xxxx xxxx"
                        : emailProvider === "custom_smtp"
                        ? "Enter webmail password"
                        : "xkeysib-xxxxxxxx / re_xxxxxxxx"
                    }
                    value={
                      emailProvider === "api_key" ? emailApiKey : gmailAppPass
                    }
                    onChange={(e) =>
                      emailProvider === "api_key"
                        ? setEmailApiKey(e.target.value)
                        : setGmailAppPass(e.target.value)
                    }
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loadingEmail}
                  style={{ ...primaryBlueBtn, width: "100%", marginTop: "0.2rem" }}
                >
                  {loadingEmail
                    ? "Verifying Connection..."
                    : emailProvider === "gmail"
                    ? "Save & Connect Gmail"
                    : "Save & Connect Domain Email"}
                </button>
              </form>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "1.35rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid #DCE4F2",
                  gap: "0.6rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => switchStep("whatsapp")}
                  style={outlineBlueBtn}
                >
                  ← Back
                </button>

                <button
                  type="button"
                  onClick={onCompleteSetup}
                  style={primaryBlueBtn}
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