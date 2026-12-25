import { useState } from "react";

const ROLE_FILTERS = ["All", "Students", "Teacher", "Staff", "Leader"];

const normalizeRole = (rawRole) => {
  const r = String(rawRole || "").toLowerCase();
  if (r.includes("student") || r.includes("trainee")) return "Students";
  if (r.includes("teacher") || r.includes("faculty") || r.includes("trainer"))
    return "Teacher";
  if (
    r.includes("chairman") ||
    r.includes("leadership") ||
    r.includes("leader") ||
    r.includes("ceo") ||
    r.includes("director") ||
    r.includes("head")
  ) {
    return "Leader";
  }
  return "Staff";
};

export default function ContactDirectory({
  contacts,
  onDelete,
  onUpdate,
  onMessageSingle,
  onMessageFiltered,
}) {
  const [activeRole, setActiveRole] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const filteredContacts = contacts.filter((c) => {
    const displayRole = normalizeRole(c.role);
    const matchesRole = activeRole === "All" || displayRole === activeRole;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.center || "").toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const startEdit = (contact) => {
    const tenDigits = String(contact.phone || "").replace(/\D/g, "").slice(-10);
    setEditingId(contact.id);
    setEditData({
      ...contact,
      phone: tenDigits,
      role: normalizeRole(contact.role),
    });
  };

  const saveEdit = () => {
    if (editData.phone.length !== 10) return;
    onUpdate(editingId, editData);
    setEditingId(null);
  };

  return (
    <section className="card">
      <div className="directory-header">
        <div>
          <h2 style={{ color: "#0b1f44" }}>
            Contact Management ({filteredContacts.length})
          </h2>
          <p className="sub-caption">
            Search, segment, and manage Saksham Bharti contacts
          </p>
        </div>

        <div className="directory-controls">
          <input
            type="text"
            className="search-input"
            placeholder="Search name, phone or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {filteredContacts.length > 0 && (
            <button
              type="button"
              className="btn-saffron-sm"
              onClick={() =>
                onMessageFiltered(
                  filteredContacts,
                  activeRole === "All" ? "All Filtered Members" : activeRole
                )
              }
            >
              Message Group ({filteredContacts.length})
            </button>
          )}
        </div>
      </div>

      <div className="filter-pills">
        {ROLE_FILTERS.map((role) => (
          <button
            key={role}
            type="button"
            className={activeRole === role ? "pill active" : "pill"}
            onClick={() => setActiveRole(role)}
          >
            {role}
          </button>
        ))}
      </div>

      {filteredContacts.length === 0 ? (
        <p className="empty-text">No members match your filter.</p>
      ) : (
        <div className="contact-list">
          {filteredContacts.map((c) => {
            const displayRole = normalizeRole(c.role);
            const isLeadership = displayRole === "Leader";
            const cleanDigits = String(c.phone || "").replace(/\D/g, "").slice(-10);
            return (
              <div
                key={c.id}
                className={
                  editingId === c.id ? "contact-item editing" : "contact-item"
                }
              >
                {editingId === c.id ? (
                  <div className="edit-grid">
                    <input
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        border: "1px solid #cbd5e1",
                        borderRadius: "12px",
                        overflow: "hidden",
                        background: "#ffffff",
                      }}
                    >
                      <span
                        style={{
                          padding: "0.45rem 0.55rem",
                          background: "#eff6ff",
                          color: "#0b1f44",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                        }}
                      >
                        +91
                      </span>
                      <input
                        value={editData.phone}
                        maxLength={10}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            phone: e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10),
                          })
                        }
                        style={{ border: "none", borderRadius: 0 }}
                      />
                    </div>
                    <input
                      value={editData.email || ""}
                      placeholder="Email ID"
                      onChange={(e) =>
                        setEditData({ ...editData, email: e.target.value })
                      }
                    />
                    <select
                      value={editData.role}
                      onChange={(e) =>
                        setEditData({ ...editData, role: e.target.value })
                      }
                    >
                      <option value="Students">Students</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Staff">Staff</option>
                      <option value="Leader">Leader</option>
                    </select>
                    <div className="actions">
                      <button
                        type="button"
                        className="btn-blue"
                        onClick={saveEdit}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="contact-top">
                        <strong>{c.name}</strong>
                        <span
                          className={`badge ${
                            isLeadership
                              ? "badge-ceo"
                              : `badge-${displayRole.toLowerCase()}`
                          }`}
                        >
                          {displayRole}
                        </span>
                        <span className="center-tag">
                          {c.center || "Vikas Nagar (VNC)"}
                        </span>
                      </div>
                      <p className="phone-text">
                        +91 {cleanDigits} {c.email ? `• ${c.email}` : ""}{" "}
                        {c.dob ? `• DOB: ${c.dob}` : ""}
                      </p>
                    </div>

                    <div className="actions">
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => startEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-blue"
                        onClick={() => onMessageSingle(c)}
                      >
                        Message
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onDelete(c.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}