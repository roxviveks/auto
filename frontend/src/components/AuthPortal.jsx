import { useState } from "react";
import SakshamLogo from "./SakshamLogo";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const CENTER_LIST = [
  "Vikas Nagar (VNC)",
  "Raghubir Nagar (RNC)",
  "Dwarka (SPK)",
  "Nangloi (NC)",
  "Rajouri Garden (HQ)",
];

export default function AuthPortal({ onLoginSuccess, onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  // Login States
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  // Register States
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [center, setCenter] = useState("Vikas Nagar (VNC)");
  const [regPassword, setRegPassword] = useState("");

  // Forgot & OTP Reset States
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const completeAuth = (user) => {
    if (onLoginSuccess) onLoginSuccess(user);
    else if (onLogin) onLogin(user);
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStatusMsg({ type: "", text: "" });
    setShowPassword(false);
    if (nextMode !== "forgot") {
      setOtpSent(false);
      setOtp("");
      setNewPassword("");
    }
  };

  // 1. Admin Login Handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) return;

    setLoading(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        completeAuth(data.user);
      } else {
        setStatusMsg({
          type: "error",
          text: data.error || "Invalid Login ID or Password.",
        });
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Unable to connect to the backend server (please check port 5000).",
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. New Admin Registration Handler
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      setStatusMsg({
        type: "error",
        text: "Please enter a valid 10-digit mobile number.",
      });
      return;
    }

    setLoading(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          phone: cleanPhone,
          center,
          password: regPassword,
        }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        completeAuth(data.user);
      } else {
        setStatusMsg({
          type: "error",
          text: data.error || "Registration failed.",
        });
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Unable to connect to the backend server.",
      });
    } finally {
      setLoading(false);
    }
  };

  // 3A. Send 6-Digit OTP Handler
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) return;

    setLoading(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
      });
      const data = await res.json();

      if (data.success) {
        setResetEmail(data.email);
        setOtpSent(true);
        setStatusMsg({
          type: "success",
          text: data.message || "6-digit OTP sent to your registered contact.",
        });
      } else {
        setStatusMsg({
          type: "error",
          text: data.error || "Account not found.",
        });
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Could not reach server to send OTP.",
      });
    } finally {
      setLoading(false);
    }
  };

  // 3B. Verify OTP & Update Password Handler
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp.trim() || !newPassword.trim()) return;

    setLoading(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: resetEmail,
          otp: otp.trim(),
          newPassword,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setOtpSent(false);
        setOtp("");
        setNewPassword("");
        setMode("login");
        setStatusMsg({
          type: "success",
          text: data.message || "Password updated! Please log in.",
        });
      } else {
        setStatusMsg({
          type: "error",
          text: data.error || "Invalid or expired OTP.",
        });
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Password reset failed due to server error.",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.66rem 0.85rem",
    borderRadius: "9px",
    border: "1.5px solid #93c5fd",
    fontSize: "0.86rem",
    color: "#0f172a",
    background: "#ffffff",
    outline: "none",
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.8rem",
    fontWeight: 700,
    color: "#1e293b",
    marginBottom: "0.32rem",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#141e5a",
        padding: "2rem 1rem",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ width: "100%", maxWidth: "460px" }}>
        {/* Top Centered Organization Header */}
        <div style={{ textAlign: "center", marginBottom: "1.3rem" }}>
          <div
            style={{
              display: "inline-flex",
              justifyContent: "center",
              background: "#ffffff",
              borderRadius: "50%",
              padding: "4px",
              border: "2px solid #3b82f6",
              boxShadow: "0 6px 18px rgba(59, 130, 246, 0.35)",
            }}
          >
            <SakshamLogo size={58} />
          </div>

          <h1
            style={{
              margin: "0.7rem 0 0.2rem",
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-0.01em",
            }}
          >
            Saksham Bharti Admin Portal
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "0.82rem",
              color: "#bfdbfe",
              fontWeight: 500,
            }}
          >
            Vikas Nagar (VNC) • Raghubir Nagar (RNC) • Dwarka (SPK) • Nangloi (NC)
          </p>
        </div>

        {/* Main Auth Card with Blue Border & Shadow */}
        <div
          style={{
            background: "#ffffff",
            border: "2px solid #3b82f6",
            borderRadius: "16px",
            padding: "1.45rem",
            boxShadow:
              "0 20px 45px rgba(8, 15, 45, 0.48), 0 0 24px rgba(59, 130, 246, 0.38)",
          }}
        >
          {/* Mode Switcher Tabs (Login / Register) */}
          {mode !== "forgot" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.5rem",
                background: "#eff6ff",
                padding: "0.32rem",
                borderRadius: "10px",
                border: "1px solid #bfdbfe",
                marginBottom: "1.15rem",
              }}
            >
              <button
                type="button"
                onClick={() => switchMode("login")}
                style={{
                  padding: "0.55rem",
                  borderRadius: "8px",
                  border: "none",
                  background: mode === "login" ? "#1e2a78" : "transparent",
                  color: mode === "login" ? "#ffffff" : "#1e2a78",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Admin Login
              </button>

              <button
                type="button"
                onClick={() => switchMode("register")}
                style={{
                  padding: "0.55rem",
                  borderRadius: "8px",
                  border: "none",
                  background: mode === "register" ? "#1e2a78" : "transparent",
                  color: mode === "register" ? "#ffffff" : "#1e2a78",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Status Message Box */}
          {statusMsg.text && (
            <div
              style={{
                padding: "0.65rem 0.85rem",
                borderRadius: "8px",
                marginBottom: "1rem",
                fontSize: "0.81rem",
                fontWeight: 600,
                background: statusMsg.type === "error" ? "#fee2e2" : "#dcfce7",
                color: statusMsg.type === "error" ? "#991b1b" : "#15803d",
                border: `1px solid ${
                  statusMsg.type === "error" ? "#fca5a5" : "#86efac"
                }`,
              }}
            >
              {statusMsg.text}
            </div>
          )}

          {/* ================================================= */}
          {/* VIEW 1: ADMIN LOGIN FORM                          */}
          {/* ================================================= */}
          {mode === "login" && (
            <form
              onSubmit={handleLoginSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}
            >
              <div>
                <label style={labelStyle}>
                  Username, Email, or Mobile Number
                </label>
                <input
                  type="text"
                  placeholder="Enter username, email, or 10-digit mobile"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.32rem",
                  }}
                >
                  <label style={{ ...labelStyle, marginBottom: 0 }}>
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#1e2a78",
                      fontSize: "0.77rem",
                      fontWeight: 700,
                      textDecoration: "underline",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>

                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ ...inputStyle, paddingRight: "3.6rem" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: "absolute",
                      right: "0.65rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#1e2a78",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "0.74rem",
                  borderRadius: "10px",
                  border: "1.5px solid #3b82f6",
                  background: "#1e2a78",
                  color: "#ffffff",
                  fontSize: "0.9rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: "0.2rem",
                  boxShadow: "0 4px 14px rgba(30, 42, 120, 0.25)",
                }}
              >
                {loading ? "Signing In..." : "Login to Portal →"}
              </button>
            </form>
          )}

          {/* ================================================= */}
          {/* VIEW 2: REGISTER NEW ADMIN ACCOUNT                */}
          {/* ================================================= */}
          {mode === "register" && (
            <form
              onSubmit={handleRegisterSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.65rem",
                }}
              >
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g., Vivek Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Username *</label>
                  <input
                    type="text"
                    placeholder="e.g., vivek_admin"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Email Address *</label>
                <input
                  type="email"
                  placeholder="admin@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.65rem",
                }}
              >
                <div>
                  <label style={labelStyle}>Mobile Number (+91) *</label>
                  <input
                    type="tel"
                    maxLength="10"
                    placeholder="10-digit mobile"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    required
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Assigned Center *</label>
                  <select
                    value={center}
                    onChange={(e) => setCenter(e.target.value)}
                    style={inputStyle}
                  >
                    {CENTER_LIST.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Create Password *</label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 4 characters"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                    minLength={4}
                    style={{ ...inputStyle, paddingRight: "3.6rem" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    style={{
                      position: "absolute",
                      right: "0.65rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#1e2a78",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "0.74rem",
                  borderRadius: "10px",
                  border: "1.5px solid #3b82f6",
                  background: "#1e2a78",
                  color: "#ffffff",
                  fontSize: "0.9rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  marginTop: "0.2rem",
                  boxShadow: "0 4px 14px rgba(30, 42, 120, 0.25)",
                }}
              >
                {loading ? "Creating Account..." : "Register & Continue →"}
              </button>
            </form>
          )}

          {/* ================================================= */}
          {/* VIEW 3: FORGOT PASSWORD & OTP VERIFICATION        */}
          {/* ================================================= */}
          {mode === "forgot" && (
            <div>
              <h2
                style={{
                  margin: "0 0 0.3rem",
                  fontSize: "1.12rem",
                  fontWeight: 800,
                  color: "#0f172a",
                }}
              >
                Reset Admin Password
              </h2>
              <p
                style={{
                  margin: "0 0 1rem",
                  fontSize: "0.82rem",
                  color: "#475569",
                  lineHeight: 1.45,
                }}
              >
                {otpSent
                  ? `Enter the 6-digit OTP sent to ${resetEmail} and choose a new password.`
                  : "Enter your registered Email or 10-digit Mobile Number to receive a 6-digit OTP."}
              </p>

              {!otpSent ? (
                <form
                  onSubmit={handleSendOtp}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.9rem",
                  }}
                >
                  <div>
                    <label style={labelStyle}>
                      Registered Email or Mobile Number
                    </label>
                    <input
                      type="text"
                      placeholder="admin@gmail.com or 10-digit mobile"
                      value={forgotIdentifier}
                      onChange={(e) => setForgotIdentifier(e.target.value)}
                      required
                      style={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: "100%",
                      padding: "0.72rem",
                      borderRadius: "10px",
                      border: "1.5px solid #3b82f6",
                      background: "#1e2a78",
                      color: "#ffffff",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {loading ? "Sending OTP..." : "Send 6-Digit OTP"}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleResetPassword}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.85rem",
                  }}
                >
                  <div>
                    <label style={labelStyle}>6-Digit OTP</label>
                    <input
                      type="text"
                      maxLength="6"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      required
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>New Password</label>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={4}
                      style={inputStyle}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: "100%",
                      padding: "0.72rem",
                      borderRadius: "10px",
                      border: "1.5px solid #3b82f6",
                      background: "#1e2a78",
                      color: "#ffffff",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {loading ? "Updating Password..." : "Verify OTP & Reset Password"}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => switchMode("login")}
                style={{
                  width: "100%",
                  marginTop: "0.85rem",
                  padding: "0.55rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#f8fafc",
                  color: "#1e2a78",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ← Back to Admin Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}