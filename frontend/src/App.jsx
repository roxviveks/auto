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

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard Overview" },
  { id: "contacts", label: "Contacts & Add Member" },
  { id: "posters", label: "Poster Studio" },
  { id: "automation", label: "Automation & Queue" },
  { id: "reports", label: "Delivery Reports" },
];

const INITIAL_MODAL_STATE = {
  isOpen: false,
  recipients: [],
  groupLabel: "",
  campaign: "",
  posterUrl: "",
};

const readStoredUser = () => {
  try {
    const saved = localStorage.getItem("sb_admin_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export default function App() {
  // Auth & Setup State
  const [user, setUser] = useState(readStoredUser);
  const [setupDone, setSetupDone] = useState(
    () => localStorage.getItem("sb_setup_done") === "true"
  );
  const [activeTab, setActiveTab] = useState("dashboard");

  // Portal Data & Gateway State
  const [contacts, setContacts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [waReady, setWaReady] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [autoReply, setAutoReply] = useState(true);
  const [autoPosterWishes, setAutoPosterWishes] = useState(true);
  const [emailStatus, setEmailStatus] = useState({ configured: false, user: "" });
  const [serverError, setServerError] = useState("");

  // Message Composer Modal State
  const [modal, setModal] = useState(INITIAL_MODAL_STATE);

  // Centralized API helper
  const apiRequest = useCallback(async (endpoint, options = {}, errorMessage = "") => {
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch {
      if (errorMessage) setServerError(errorMessage);
      return null;
    }
  }, []);

  // Fetch all dashboard data
  const fetchAllData = useCallback(async () => {
    try {
      const [statusRes, contactsRes, logsRes, schedRes] = await Promise.all([
        fetch(`${API_URL}/status`),
        fetch(`${API_URL}/contacts`),
        fetch(`${API_URL}/logs`),
        fetch(`${API_URL}/schedules`),
      ]);

      if (statusRes.ok) {
        const status = await statusRes.json();
        setWaReady(Boolean(status.waReady));
        setQrImage(status.qr || "");
        if (typeof status.autoReply === "boolean") setAutoReply(status.autoReply);
        if (typeof status.autoPosterWishes === "boolean") {
          setAutoPosterWishes(status.autoPosterWishes);
        }
        if (status.email) setEmailStatus(status.email);
        setServerError("");
      }

      if (contactsRes.ok) {
        const data = await contactsRes.json();
        setContacts(Array.isArray(data) ? data : []);
      }

      if (logsRes.ok) {
        const data = await logsRes.json();
        setLogs(Array.isArray(data) ? data : []);
      }

      if (schedRes.ok) {
        const data = await schedRes.json();
        setSchedules(Array.isArray(data) ? data : []);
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

  // Auth & Setup Handlers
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

  // Contact Handlers
  const handleAddContact = async (newMember) => {
    const res = await apiRequest(
      "/contacts",
      { method: "POST", body: JSON.stringify(newMember) },
      "Failed to save contact. Backend server is unreachable."
    );
    if (res) fetchAllData();
  };

  const handleBulkImport = async (importedList) => {
    const res = await apiRequest(
      "/contacts/bulk",
      { method: "POST", body: JSON.stringify({ contacts: importedList }) },
      "Bulk import failed. Backend server is unreachable."
    );
    if (res) fetchAllData();
  };

  const handleUpdateContact = async (id, updated) => {
    const res = await apiRequest(
      `/contacts/${id}`,
      { method: "PUT", body: JSON.stringify(updated) },
      "Failed to update contact."
    );
    if (res) fetchAllData();
  };

  const handleDeleteContact = async (id) => {
    const res = await apiRequest(
      `/contacts/${id}`,
      { method: "DELETE" },
      "Failed to remove contact."
    );
    if (res) fetchAllData();
  };

  // Automation & Logs Handlers
  const handleToggleBot = async () => {
    const res = await apiRequest("/settings/auto-reply", {
      method: "POST",
      body: JSON.stringify({ enabled: !autoReply }),
    });
    if (res) setAutoReply((prev) => !prev);
  };

  const handleToggleAutoWishes = async () => {
    const res = await apiRequest("/settings/auto-wishes", {
      method: "POST",
      body: JSON.stringify({ enabled: !autoPosterWishes }),
    });
    if (res) setAutoPosterWishes((prev) => !prev);
  };

  const handleClearLogs = async () => {
    const res = await apiRequest("/logs", { method: "DELETE" });
    if (res) setLogs([]);
  };

  // Message Modal Handlers
  const openComposer = (recipients, groupLabel, campaign = "", posterUrl = "") => {
    setModal({ isOpen: true, recipients, groupLabel, campaign, posterUrl });
  };

  const closeComposer = () => setModal(INITIAL_MODAL_STATE);

  const handleSendMessages = async (payload) => {
    closeComposer();
    const res = await apiRequest(
      "/send",
      { method: "POST", body: JSON.stringify(payload) },
      "Failed to dispatch messages. Please check server connection."
    );
    if (res) fetchAllData();
  };

  const handleScheduleMessages = async (payload) => {
    closeComposer();
    const res = await apiRequest(
      "/schedules",
      { method: "POST", body: JSON.stringify(payload) },
      "Failed to schedule campaign."
    );
    if (res) fetchAllData();
  };

  // Early Gateways
  if (!user) return <AuthPortal onLoginSuccess={handleLoginSuccess} />;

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

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label || "Dashboard";

  return (
    <div className="portal-shell">
      {/* Sidebar */}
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

      {/* Main Content */}
      <main className="portal-main">
        <header className="topbar-header">
          <div className="topbar-title">
            <h2>{activeNavLabel}</h2>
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
            <button type="button" className="btn-danger" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <div className="content-container">
          {serverError && <div className="auth-error">{serverError}</div>}

          {activeTab === "dashboard" && (
            <div className="motion-section">
              <AdminStatsBar
                contacts={contacts}
                logs={logs}
                schedules={schedules}
                waReady={waReady}
              />
              <Analytics3DCharts contacts={contacts} logs={logs} />
              <ContactDirectory
                contacts={contacts}
                onDelete={handleDeleteContact}
                onUpdate={handleUpdateContact}
                onMessageSingle={(member) => openComposer([member], member.name)}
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
                onMessageSingle={(member) => openComposer([member], member.name)}
                onMessageFiltered={(list, label) => openComposer(list, label)}
              />
            </div>
          )}

          {activeTab === "posters" && (
            <div className="motion-section">
              <PosterStudio
                contacts={contacts}
                onSendWithPoster={(posterUrl, title, targetList) =>
                  openComposer(targetList, title, title, posterUrl)
                }
              />
            </div>
          )}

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

          {activeTab === "reports" && (
            <div className="motion-section">
              <DeliveryLogsTable logs={logs} onClearLogs={handleClearLogs} />
            </div>
          )}
        </div>
      </main>

      <MessageModal
        isOpen={modal.isOpen}
        onClose={closeComposer}
        recipients={modal.recipients}
        groupLabel={modal.groupLabel}
        initialCampaign={modal.campaign}
        initialPosterUrl={modal.posterUrl}
        onSend={handleSendMessages}
        onSchedule={handleScheduleMessages}
      />
    </div>
  );
}