import { useState, useEffect, useCallback } from "react";
import SakshamLogo from "./components/SakshamLogo";
import AdminStatsBar from "./components/AdminStatsBar";
import Analytics3DCharts from "./components/Analytics3DCharts";
import ContactForm from "./components/ContactForm";
import ContactDirectory from "./components/ContactDirectory";
import AutomationPanel from "./components/AutomationPanel";
import DeliveryLogsTable from "./components/DeliveryLogsTable";
import PosterStudio from "./components/PosterStudio";
import MessageModal from "./components/MessageModal";
import AuthPortal from "./components/AuthPortal";
import ChannelSetupWizard from "./components/ChannelSetupWizard";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("sb_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [setupDone, setSetupDone] = useState(() => {
    return localStorage.getItem("sb_setup_done") === "true";
  });

  // Tabs: "dashboard" | "contacts" | "posters" | "automation" | "reports"
  const [activeTab, setActiveTab] = useState("dashboard");

  const [contacts, setContacts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [waReady, setWaReady] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [autoReply, setAutoReply] = useState(true);
  const [autoPosterWishes, setAutoPosterWishes] = useState(true);
  const [emailStatus, setEmailStatus] = useState({ configured: false, user: "" });
  const [serverError, setServerError] = useState("");

  // Message Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalRecipients, setModalRecipients] = useState([]);
  const [modalGroupLabel, setModalGroupLabel] = useState("");
  const [modalCampaign, setModalCampaign] = useState("");

  const fetchAllData = useCallback(async () => {
    try {
      const [statusRes, contactsRes, logsRes, schedRes] = await Promise.all([
        fetch(`${API_URL}/status`),
        fetch(`${API_URL}/contacts`),
        fetch(`${API_URL}/logs`),
        fetch(`${API_URL}/schedules`),
      ]);

      if (statusRes.ok) {
        const s = await statusRes.json();
        setWaReady(Boolean(s.waReady));
        setQrImage(s.qr || "");
        if (typeof s.autoReply === "boolean") setAutoReply(s.autoReply);
        if (typeof s.autoPosterWishes === "boolean")
          setAutoPosterWishes(s.autoPosterWishes);
        if (s.email) setEmailStatus(s.email);
        setServerError("");
      }

      if (contactsRes.ok) {
        const cData = await contactsRes.json();
        setContacts(Array.isArray(cData) ? cData : []);
      }

      if (logsRes.ok) {
        const lData = await logsRes.json();
        setLogs(Array.isArray(lData) ? lData : []);
      }

      if (schedRes.ok) {
        const scData = await schedRes.json();
        setSchedules(Array.isArray(scData) ? scData : []);
      }
    } catch {
      setServerError(
        "Unable to connect to the backend server. Please verify the API URL or ensure the backend service is running."
      );
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchAllData();
    const interval = setInterval(fetchAllData, 8000);
    return () => clearInterval(interval);
  }, [user, fetchAllData]);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    localStorage.setItem("sb_admin_user", JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("sb_admin_user");
  };

  const handleCompleteSetup = () => {
    setSetupDone(true);
    localStorage.setItem("sb_setup_done", "true");
  };

  const handleAddContact = async (newMember) => {
    try {
      const res = await fetch(`${API_URL}/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMember),
      });
      if (res.ok) fetchAllData();
    } catch {
      setServerError("Failed to save contact. Backend server is unreachable.");
    }
  };

  const handleBulkImport = async (importedList) => {
    try {
      const res = await fetch(`${API_URL}/contacts/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contacts: importedList }),
      });
      if (res.ok) fetchAllData();
    } catch {
      setServerError("Bulk import failed. Backend server is unreachable.");
    }
  };

  const handleUpdateContact = async (id, updated) => {
    try {
      const res = await fetch(`${API_URL}/contacts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) fetchAllData();
    } catch {
      setServerError("Failed to update contact.");
    }
  };

  const handleDeleteContact = async (id) => {
    try {
      const res = await fetch(`${API_URL}/contacts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) fetchAllData();
    } catch {
      setServerError("Failed to remove contact.");
    }
  };

  const handleToggleBot = async () => {
    try {
      const res = await fetch(`${API_URL}/settings/auto-reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !autoReply }),
      });
      if (res.ok) setAutoReply((prev) => !prev);
    } catch {
      // Ignore
    }
  };

  const handleToggleAutoWishes = async () => {
    try {
      const res = await fetch(`${API_URL}/settings/auto-wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !autoPosterWishes }),
      });
      if (res.ok) setAutoPosterWishes((prev) => !prev);
    } catch {
      // Ignore
    }
  };

  const handleClearLogs = async () => {
    try {
      const res = await fetch(`${API_URL}/logs`, { method: "DELETE" });
      if (res.ok) setLogs([]);
    } catch {
      // Ignore
    }
  };

  const openComposer = (targetList, label, campaign = "") => {
    setModalRecipients(targetList);
    setModalGroupLabel(label);
    setModalCampaign(campaign);
    setModalOpen(true);
  };

  const handleSendMessages = async (payload) => {
    setModalOpen(false);
    try {
      await fetch(`${API_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      fetchAllData();
    } catch {
      setServerError("Failed to dispatch messages. Please check server connection.");
    }
  };

  const handleScheduleMessages = async (payload) => {
    setModalOpen(false);
    try {
      await fetch(`${API_URL}/schedules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      fetchAllData();
    } catch {
      setServerError("Failed to schedule campaign.");
    }
  };

  if (!user) {
    return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
  }

  if (!setupDone) {
    return (
      <ChannelSetupWizard
        user={user}
        waReady={waReady}
        qrImage={qrImage}
        emailStatus={emailStatus}
        onEmailConnected={setEmailStatus}
        onCompleteSetup={handleCompleteSetup}
      />
    );
  }

  const NAV_ITEMS = [
    { id: "dashboard", label: "Dashboard Overview" },
    { id: "contacts", label: "Contacts & Add Member" },
    { id: "posters", label: "Poster Studio" },
    { id: "automation", label: "Automation & Queue" },
    { id: "reports", label: "Delivery Reports" },
  ];

  return (
    <div className="portal-shell">
      {/* Corporate Navy Blue Sidebar */}
      <aside className="portal-sidebar">
        <div>
          <div className="sidebar-brand">
            <div className="logo-ring">
              <SakshamLogo size={48} />
            </div>
            <div>
              <h1>Saksham Bharti</h1>
              <p>Outreach & Operations</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={activeTab === item.id ? "nav-item active" : "nav-item"}
                onClick={() => setActiveTab(item.id)}
              >
                <span>{item.label}</span>
                {item.id === "contacts" && (
                  <span
                    style={{
                      background: "rgba(255,255,255,0.18)",
                      padding: "0.12rem 0.5rem",
                      borderRadius: "999px",
                      fontSize: "0.72rem",
                    }}
                  >
                    {contacts.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className={`status-chip ${waReady ? "online" : "offline"}`}>
            <span>{waReady ? "●" : "○"}</span>
            <span>{waReady ? "WhatsApp Connected" : "WhatsApp Offline"}</span>
          </div>
          <button
            type="button"
            className="btn-outline"
            style={{ width: "100%", fontSize: "0.76rem" }}
            onClick={() => setSetupDone(false)}
          >
            Gateway Settings
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="portal-main">
        <header className="topbar-header">
          <div className="topbar-title">
            <h2>
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard"}
            </h2>
            <span>
              Vikas Nagar (VNC) • Raghubir Nagar (RNC) • Dwarka (SPK) • Nangloi (NC)
            </span>
          </div>

          <div className="header-actions">
            <span className="admin-badge">
              {user.fullName || "Admin"} ({user.center || "VNC"})
            </span>
            <button
              type="button"
              className="btn-saffron-sm"
              onClick={() =>
                openComposer(contacts, "All Registered Members", "Broadcast")
              }
              disabled={contacts.length === 0}
            >
              Broadcast All ({contacts.length})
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

        <div className="content-container">
          {serverError && <div className="auth-error">{serverError}</div>}

          {/* ========================================================== */}
          {/* 1. DASHBOARD VIEW (All sections + 2D Charts ONLY here,     */}
          {/*    NO Add Contact form here)                               */}
          {/* ========================================================== */}
          {activeTab === "dashboard" && (
            <div className="motion-section">
              <AdminStatsBar
                contacts={contacts}
                logs={logs}
                schedules={schedules}
                waReady={waReady}
              />

              {/* Charts appear ONLY in Dashboard */}
              <Analytics3DCharts contacts={contacts} logs={logs} />

              <ContactDirectory
                contacts={contacts}
                onDelete={handleDeleteContact}
                onUpdate={handleUpdateContact}
                onMessageSingle={(member) =>
                  openComposer([member], member.name)
                }
                onMessageFiltered={(list, label) => openComposer(list, label)}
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
                onRefreshData={fetchAllData}
              />

              <DeliveryLogsTable logs={logs} onClearLogs={handleClearLogs} />
            </div>
          )}

          {/* ========================================================== */}
          {/* 2. CONTACTS TAB (Add New Contact form + Directory ONLY)    */}
          {/* ========================================================== */}
          {activeTab === "contacts" && (
            <div
              className="motion-section"
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(330px, 410px) 1fr",
                gap: "1.25rem",
                alignItems: "start",
              }}
            >
              <ContactForm
                onAddContact={handleAddContact}
                onBulkImport={handleBulkImport}
              />

              <ContactDirectory
                contacts={contacts}
                onDelete={handleDeleteContact}
                onUpdate={handleUpdateContact}
                onMessageSingle={(member) =>
                  openComposer([member], member.name)
                }
                onMessageFiltered={(list, label) => openComposer(list, label)}
              />
            </div>
          )}

          {/* ========================================================== */}
          {/* 3. POSTER STUDIO TAB                                       */}
          {/* ========================================================== */}
          {activeTab === "posters" && (
            <div className="motion-section">
              <PosterStudio
                contacts={contacts}
                onSendWithPoster={(posterUrl, title, targetList) =>
                  openComposer(targetList, title, title)
                }
              />
            </div>
          )}

          {/* ========================================================== */}
          {/* 4. AUTOMATION TAB                                          */}
          {/* ========================================================== */}
          {activeTab === "automation" && (
            <div className="motion-section">
              <AutomationPanel
                waReady={waReady}
                qrImage={qrImage}
                autoReply={autoReply}
                autoPosterWishes={autoPosterWishes}
                schedules={schedules}
                contacts={contacts}
                onToggleBot={handleToggleBot}
                onToggleAutoWishes={handleToggleAutoWishes}
                onRefreshData={fetchAllData}
              />
            </div>
          )}

          {/* ========================================================== */}
          {/* 5. DELIVERY REPORTS TAB                                    */}
          {/* ========================================================== */}
          {activeTab === "reports" && (
            <div className="motion-section">
              <DeliveryLogsTable logs={logs} onClearLogs={handleClearLogs} />
            </div>
          )}
        </div>
      </main>

      <MessageModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        recipients={modalRecipients}
        groupLabel={modalGroupLabel}
        initialCampaign={modalCampaign}
        onSend={handleSendMessages}
        onSchedule={handleScheduleMessages}
      />
    </div>
  );
}

