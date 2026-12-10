import React, { useState, useEffect } from "react";
import "./App.css";
import SakshamLogo from "./components/SakshamLogo";
import AuthPortal from "./components/AuthPortal";
import ChannelSetupWizard from "./components/ChannelSetupWizard";
import AdminStatsBar from "./components/AdminStatsBar";
import ContactForm from "./components/ContactForm";
import ContactDirectory from "./components/ContactDirectory";
import AutomationPanel from "./components/AutomationPanel";
import DeliveryLogsTable from "./components/DeliveryLogsTable";
import MessageModal from "./components/MessageModal";
import PosterStudio from "./components/PosterStudio";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const DELHI_CENTERS = [
  "Vikas Nagar (VNC)",
  "Raghubir Nagar (RNC)",
  "Dwarka (SPK)",
  "Nangloi (NC)",
];

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected UI error occurred.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f1f5f9",
            padding: "1.5rem",
          }}
        >
          <div
            style={{
              maxWidth: "480px",
              width: "100%",
              background: "#ffffff",
              border: "2px solid #dc2626",
              borderRadius: "12px",
              padding: "1.4rem",
            }}
          >
            <h2 style={{ margin: "0 0 0.5rem", color: "#dc2626" }}>
              Portal Display Error
            </h2>
            <p style={{ fontSize: "0.86rem", color: "#334155" }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              className="btn-navy"
              onClick={() => {
                localStorage.removeItem("sb_admin_user");
                window.location.reload();
              }}
            >
              Reset & Reload Portal
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function DashboardApp() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sb_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showSetup, setShowSetup] = useState(false);
  const [setupPage, setSetupPage] = useState("whatsapp");
  const [sidebarMini, setSidebarMini] = useState(false);
  const [activeNav, setActiveNav] = useState("overview");

  const [contacts, setContacts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [waReady, setWaReady] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [emailConnected, setEmailConnected] = useState(false);
  const [connectedGmail, setConnectedGmail] = useState("");
  const [autoReply, setAutoReply] = useState(true);
  const [autoPosterWishes, setAutoPosterWishes] = useState(true);

  const [banner, setBanner] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalRecipients, setModalRecipients] = useState([]);
  const [modalLabel, setModalLabel] = useState("");
  const [modalPoster, setModalPoster] = useState("");
  const [modalPresetCampaign, setModalPresetCampaign] = useState("");

  const showNotice = (text) => {
    setBanner(text);
    setTimeout(() => setBanner(""), 5000);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem("sb_admin_user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowSetup(false);
    localStorage.removeItem("sb_admin_user");
  };

  const openChannelSetup = (page) => {
    setSetupPage(page);
    setShowSetup(true);
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_URL}/status`);
      if (!res.ok) return;
      const data = await res.json();
      setWaReady(Boolean(data.whatsappReady ?? data.waReady));
      setQrImage(String(data.qrCode ?? data.qrImage ?? ""));
      setEmailConnected(Boolean(data.emailConfigured ?? data.emailConnected));
      setConnectedGmail(String(data.gmailUser ?? data.connectedGmail ?? ""));
      if (typeof data.autoReply === "boolean") {
        setAutoReply(data.autoReply);
      }
      if (typeof data.autoPosterWishes === "boolean") {
        setAutoPosterWishes(data.autoPosterWishes);
      }
    } catch {
      // Backend offline
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [cRes, lRes, sRes] = await Promise.allSettled([
        fetch(`${API_URL}/contacts`),
        fetch(`${API_URL}/logs`),
        fetch(`${API_URL}/schedules`),
      ]);

      if (cRes.status === "fulfilled" && cRes.value.ok) {
        const rawContacts = await cRes.value.json();
        const list = Array.isArray(rawContacts)
          ? rawContacts
          : Array.isArray(rawContacts?.contacts)
          ? rawContacts.contacts
          : [];
        setContacts(
          list.map((c, idx) => ({
            ...c,
            id: c.id ?? idx,
            name: String(c.name || ""),
            phone: String(c.phone || ""),
            email: String(c.email || ""),
            role: String(c.role || "Students"),
            center: String(c.center || "Vikas Nagar (VNC)"),
          }))
        );
      }

      if (lRes.status === "fulfilled" && lRes.value.ok) {
        const rawLogs = await lRes.value.json();
        const list = Array.isArray(rawLogs)
          ? rawLogs
          : Array.isArray(rawLogs?.logs)
          ? rawLogs.logs
          : [];
        setLogs(
          list.map((l, idx) => ({
            ...l,
            id: l.id ?? idx,
            recipientName: String(l.recipientName || l.name || "Member"),
            phone: String(l.phone || ""),
            center: String(l.center || "Vikas Nagar (VNC)"),
            campaign: String(l.campaign || l.event || ""),
            message: String(l.message || ""),
            status: String(
              l.status || (l.whatsapp || l.email ? "Sent" : "Failed")
            ),
            error: l.error ? String(l.error) : "",
            timestamp: l.timestamp || l.sentAt || new Date().toISOString(),
          }))
        );
      }

      if (sRes.status === "fulfilled" && sRes.value.ok) {
        const rawSchedules = await sRes.value.json();
        const list = Array.isArray(rawSchedules)
          ? rawSchedules
          : Array.isArray(rawSchedules?.schedules)
          ? rawSchedules.schedules
          : [];
        setSchedules(
          list.map((s, idx) => ({
            ...s,
            id: s.id ?? idx,
            recipients: Array.isArray(s.recipients) ? s.recipients : [],
            sendAt: s.sendAt || new Date().toISOString(),
            status: String(s.status || "pending"),
          }))
        );
      }
    } catch {
      // Backend offline
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    fetchStatus();
    fetchDashboardData();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const intervalMs = waReady && emailConnected && !showSetup ? 15000 : 4000;
    const interval = setInterval(() => {
      if (document.hidden) return;
      fetchStatus();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [currentUser, waReady, emailConnected, showSetup]);

  const handleAddContact = async (newMember) => {
    try {
      const res = await fetch(`${API_URL}/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMember),
      });
      const saved = await res.json();
      const safeMember = {
        ...saved,
        id: saved.id ?? Date.now(),
        name: String(saved.name || newMember.name || ""),
        phone: String(saved.phone || newMember.phone || ""),
        email: String(saved.email || newMember.email || ""),
        role: String(saved.role || newMember.role || "Students"),
        center: String(saved.center || newMember.center || "Vikas Nagar (VNC)"),
      };
      setContacts((prev) => [safeMember, ...prev]);
      showNotice(`${safeMember.name} added to Saksham Bharti directory.`);
    } catch {
      showNotice("Backend server is offline on port 5000.");
    }
  };

  const handleBulkImport = async (importedList) => {
    try {
      const res = await fetch(`${API_URL}/contacts/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contacts: importedList }),
      });
      if (res.ok) {
        await fetchDashboardData();
        showNotice(`${importedList.length} members imported successfully.`);
        return;
      }
      for (const item of importedList) {
        await fetch(`${API_URL}/contacts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
      }
      await fetchDashboardData();
      showNotice(`${importedList.length} members imported successfully.`);
    } catch {
      showNotice("Failed to import CSV contacts.");
    }
  };

  const handleDeleteContact = async (id) => {
    try {
      await fetch(`${API_URL}/contacts/${id}`, { method: "DELETE" });
      setContacts((prev) => prev.filter((c) => c.id !== id));
      showNotice("Member removed from directory.");
    } catch {
      showNotice("Could not delete member.");
    }
  };

  const handleUpdateContact = async (id, updated) => {
    try {
      const res = await fetch(`${API_URL}/contacts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const saved = res.ok ? await res.json() : updated;
      setContacts((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...saved,
                name: String(saved.name || c.name || ""),
                phone: String(saved.phone || c.phone || ""),
              }
            : c
        )
      );
      showNotice("Member details updated.");
    } catch {
      showNotice("Could not update member.");
    }
  };

  const handleToggleBot = async () => {
    const nextState = !autoReply;
    setAutoReply(nextState);
    try {
      await fetch(`${API_URL}/bot/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoReply: nextState }),
      });
      showNotice(`24/7 Auto-Reply Bot turned ${nextState ? "ON" : "OFF"}.`);
    } catch {
      // Keep UI state
    }
  };

  const handleToggleAutoWishes = async () => {
    const nextState = !autoPosterWishes;
    setAutoPosterWishes(nextState);
    try {
      await fetch(`${API_URL}/auto-wishes/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoPosterWishes: nextState }),
      });
      showNotice(
        `Auto Birthday & Holiday Wishes turned ${nextState ? "ON" : "OFF"}.`
      );
    } catch {
      // Keep UI state
    }
  };

  const handleClearLogs = async () => {
    try {
      const delRes = await fetch(`${API_URL}/logs`, { method: "DELETE" });
      if (!delRes.ok) {
        await fetch(`${API_URL}/logs/clear`, { method: "POST" });
      }
      setLogs([]);
      showNotice("Delivery logs cleared.");
    } catch {
      showNotice("Could not clear logs.");
    }
  };

  const openMessageModal = (
    recipients,
    label,
    attachedPoster = "",
    presetCampaign = ""
  ) => {
    if (!recipients || recipients.length === 0) {
      showNotice("No recipients selected.");
      return;
    }
    setModalRecipients(recipients);
    setModalLabel(label);
    setModalPoster(attachedPoster);
    setModalPresetCampaign(presetCampaign);
    setModalOpen(true);
  };

  const handleSendMessage = async ({
    recipients,
    message,
    roleMessages,
    subject,
    channels,
    posterImage,
    campaignName,
  }) => {
    setModalOpen(false);
    showNotice(`Sending message to ${recipients.length} member(s)...`);
    try {
      const res = await fetch(`${API_URL}/send-now`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients,
          messageTemplate: message,
          posterImage: posterImage || "",
          payload: {
            subject,
            channels,
            roleMessages: roleMessages || {},
            posterImage: posterImage || "",
            campaignName: campaignName || modalLabel || "Manual Broadcast",
          },
        }),
      });
      if (res.ok) {
        showNotice(`Message dispatched to ${recipients.length} member(s).`);
        fetchDashboardData();
        setTimeout(() => fetchDashboardData(), 2500);
      } else {
        showNotice("Failed to dispatch messages.");
      }
    } catch {
      showNotice("Backend server is offline on port 5000.");
    }
  };

  const handleScheduleMessage = async ({
    recipients,
    message,
    roleMessages,
    subject,
    channels,
    sendAt,
    posterImage,
    campaignName,
  }) => {
    setModalOpen(false);
    try {
      const res = await fetch(`${API_URL}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients,
          messageTemplate: message,
          sendAt,
          posterImage: posterImage || "",
          payload: {
            subject,
            channels,
            roleMessages: roleMessages || {},
            posterImage: posterImage || "",
            campaignName: campaignName || modalLabel || "Scheduled Campaign",
          },
        }),
      });
      if (res.ok) {
        showNotice(
          `Scheduled for ${recipients.length} member(s) at ${new Date(
            sendAt
          ).toLocaleString()}.`
        );
        fetchDashboardData();
      }
    } catch {
      showNotice("Could not schedule message.");
    }
  };

  if (!currentUser) {
    return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
  }

  if (showSetup) {
    return (
      <ChannelSetupWizard
        currentUser={currentUser}
        initialPage={setupPage}
        waReady={waReady}
        qrImage={qrImage}
        emailConnected={emailConnected}
        connectedGmail={connectedGmail}
        onEmailConnected={(gmail) => {
          setEmailConnected(true);
          setConnectedGmail(gmail);
        }}
        onEmailDisconnected={() => {
          setEmailConnected(false);
          setConnectedGmail("");
        }}
        onWhatsAppDisconnected={() => {
          setWaReady(false);
          setQrImage("");
        }}
        onCompleteSetup={() => {
          setShowSetup(false);
          fetchStatus();
        }}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="admin-layout">
      <aside className={sidebarMini ? "admin-sidebar mini" : "admin-sidebar"}>
        <div className="sidebar-brand">
          <div className="logo-ring">
            <SakshamLogo size={38} />
          </div>
          {!sidebarMini && (
            <div className="brand-text">
              <h2>SAKSHAM BHARTI</h2>
              <span>अक्षम से सक्षम</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={activeNav === "overview" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveNav("overview")}
          >
            <span className="nav-icon">📊</span>
            {!sidebarMini && <span>Dashboard Overview</span>}
          </button>

          <button
            type="button"
            className={activeNav === "directory" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveNav("directory")}
          >
            <span className="nav-icon">👥</span>
            {!sidebarMini && <span>Member Directory</span>}
          </button>

          <button
            type="button"
            className={activeNav === "posters" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveNav("posters")}
          >
            <span className="nav-icon">🖼️</span>
            {!sidebarMini && <span>Occasion Posters</span>}
          </button>

          <button
            type="button"
            className={
              activeNav === "automation" ? "nav-item active" : "nav-item"
            }
            onClick={() => setActiveNav("automation")}
          >
            <span className="nav-icon">⚙️</span>
            {!sidebarMini && <span>WhatsApp Automation</span>}
          </button>

          <button
            type="button"
            className={activeNav === "logs" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveNav("logs")}
          >
            <span className="nav-icon">📋</span>
            {!sidebarMini && <span>Delivery Logs</span>}
          </button>
        </nav>

        {!sidebarMini && (
          <div className="sidebar-centers">
            <h4>Delhi Training Centers</h4>
            {DELHI_CENTERS.map((centerName) => {
              const count = contacts.filter((c) =>
                String(c.center || "").includes(centerName.split(" ")[0])
              ).length;
              return (
                <div key={centerName} className="center-stat-row">
                  <span>{centerName}</span>
                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: "auto", width: "100%" }}>
          <button
            type="button"
            className="sidebar-collapse-footer"
            onClick={() => setSidebarMini((prev) => !prev)}
          >
            {sidebarMini ? "→" : "← Collapse Sidebar"}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarMini((prev) => !prev)}
              title="Toggle Sidebar"
            >
              ☰
            </button>
            <div className="topbar-title-group">
              <span className="topbar-brand-pill">
                SAKSHAM BHARTI • MULTI-CHANNEL OUTREACH PORTAL
              </span>
              <h1>Admin Control Panel</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="user-pill">
              {currentUser.fullName || currentUser.username}
            </span>

            <button
              type="button"
              className="btn-outline"
              onClick={() => openChannelSetup("whatsapp")}
              style={{
                borderColor: waReady ? "#16a34a" : "#dc2626",
                color: waReady ? "#15803d" : "#b91c1c",
                background: waReady ? "#f0fdf4" : "#fef2f2",
              }}
            >
              {waReady
                ? "● WhatsApp: Connected"
                : "○ WhatsApp: Disconnected"}
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={() => openChannelSetup("email")}
              style={{
                borderColor: emailConnected ? "#16a34a" : "#dc2626",
                color: emailConnected ? "#15803d" : "#b91c1c",
                background: emailConnected ? "#f0fdf4" : "#fef2f2",
              }}
            >
              {emailConnected
                ? "● Gmail: Connected"
                : "○ Gmail: Disconnected"}
            </button>

            <button
              type="button"
              className="btn-saffron"
              onClick={() => openMessageModal(contacts, "All Members")}
            >
              Broadcast All
            </button>

            <button
              type="button"
              className="btn-danger"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        {banner && <div className="status-banner">{banner}</div>}

        <AdminStatsBar
          contacts={contacts}
          logs={logs}
          schedules={schedules}
          waReady={waReady}
        />

        {activeNav === "overview" && (
          <div className="overview-grid">
            <div className="left-column">
              <ContactForm
                onAddContact={handleAddContact}
                onBulkImport={handleBulkImport}
              />
              <AutomationPanel
                waReady={waReady}
                qrImage={qrImage}
                autoReply={autoReply}
                autoPosterWishes={autoPosterWishes}
                schedules={schedules}
                contacts={contacts}
                onToggleBot={handleToggleBot}
                onToggleAutoWishes={handleToggleAutoWishes}
                onRefreshData={fetchDashboardData}
              />
            </div>

            <div className="right-column">
              <ContactDirectory
                contacts={contacts}
                onDelete={handleDeleteContact}
                onUpdate={handleUpdateContact}
                onMessageSingle={(c) => openMessageModal([c], c.name)}
                onMessageFiltered={(list, label) => openMessageModal(list, label)}
              />
              <DeliveryLogsTable logs={logs} onClearLogs={handleClearLogs} />
            </div>
          </div>
        )}

        {activeNav === "directory" && (
          <div className="overview-grid">
            <div className="left-column">
              <ContactForm
                onAddContact={handleAddContact}
                onBulkImport={handleBulkImport}
              />
            </div>
            <div className="right-column">
              <ContactDirectory
                contacts={contacts}
                onDelete={handleDeleteContact}
                onUpdate={handleUpdateContact}
                onMessageSingle={(c) => openMessageModal([c], c.name)}
                onMessageFiltered={(list, label) => openMessageModal(list, label)}
              />
            </div>
          </div>
        )}

        {activeNav === "posters" && (
          <PosterStudio
            contacts={contacts}
            onSendWithPoster={(posterBase64, occasionTitle, targetRecipients) =>
              openMessageModal(
                targetRecipients,
                occasionTitle,
                posterBase64,
                occasionTitle
              )
            }
          />
        )}

        {activeNav === "automation" && (
          <AutomationPanel
            waReady={waReady}
            qrImage={qrImage}
            autoReply={autoReply}
            autoPosterWishes={autoPosterWishes}
            schedules={schedules}
            contacts={contacts}
            onToggleBot={handleToggleBot}
            onToggleAutoWishes={handleToggleAutoWishes}
            onRefreshData={fetchDashboardData}
          />
        )}

        {activeNav === "logs" && (
          <DeliveryLogsTable logs={logs} onClearLogs={handleClearLogs} />
        )}
      </main>

      <MessageModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        recipients={modalRecipients}
        groupLabel={modalLabel}
        initialPoster={modalPoster}
        initialCampaign={modalPresetCampaign}
        onSend={handleSendMessage}
        onSchedule={handleScheduleMessage}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DashboardApp />
    </ErrorBoundary>
  );
}