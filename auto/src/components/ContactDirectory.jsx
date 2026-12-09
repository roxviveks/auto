import { useState } from "react";

const ROLE_FILTERS = ["All", "Student", "Teacher", "Chairman / Leadership", "Volunteer"];

const normalizeRole = (rawRole) => {
  const r = (rawRole || "").toLowerCase();
  if (r === "trainee" || r === "student") return "Student";
  if (r.includes("teacher") || r.includes("faculty")) return "Teacher";
  if (
    r.includes("chairman") ||
    r.includes("leadership") ||
    r.includes("ceo") ||
    r.includes("coordinator") ||
    r.includes("director") ||
    r.includes("head")
  ) {
    return "Chairman / Leadership";
  }
  return rawRole || "Student";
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
          <h2>Saksham Bharti Directory ({filteredContacts.length})</h2>
          <p className="sub-caption">Students, Teachers & Chairman / Leadership</p>
        </div>

        <div className="directory-controls">
          <input
            type="text"
            className="search-input"
            placeholder="Search name, +91 number, center..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {filteredContacts.length > 0 && (
            <button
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
            const isLeadership = displayRole === "Chairman / Leadership";
            const cleanDigits = String(c.phone || "").replace(/\D/g, "").slice(-10);
            return (
              <div key={c.id} className={editingId === c.id ? "contact-item editing" : "contact-item"}>
                {editingId === c.id ? (
                  <div className="edit-grid">
                    <input
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        overflow: "hidden",
                        background: "#fff",
                      }}
                    >
                      <span
                        style={{
                          padding: "0.45rem 0.55rem",
                          background: "#e2e8f0",
                          fontWeight: 700,
                          fontSize: "0.85rem",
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
                            phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                          })
                        }
                        style={{ border: "none", flex: 1, outline: "none" }}
                      />
                    </div>
                    <input
                      value={editData.email || ""}
                      placeholder="Email ID"
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    />
                    <select
                      value={editData.role}
                      onChange={(e) => setEditData({ ...editData, role: e.target.value })}
                    >
                      <option value="Student">Student</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Chairman / Leadership">Chairman / Leadership</option>
                      <option value="Volunteer">Volunteer</option>
                    </select>
                    <div className="actions">
                      <button className="btn-green" onClick={saveEdit}>Save</button>
                      <button className="btn-outline" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="contact-info">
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
                        <span className="center-tag">{c.center || "Rajouri Garden"}</span>
                      </div>
                      <p className="phone-text">
                        +91 {cleanDigits} {c.email ? `• ${c.email}` : ""} {c.dob ? `• DOB: ${c.dob}` : ""}
                      </p>
                    </div>

                    <div className="actions">
                      <button className="btn-outline" onClick={() => startEdit(c)}>
                        Edit
                      </button>
                      <button className="btn-green" onClick={() => onMessageSingle(c)}>
                        Message
                      </button>
                      <button className="btn-danger" onClick={() => onDelete(c.id)}>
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