import React, { useState, useEffect } from "react";
import { renderPersonalizedPosterBase64 } from "../utils/posterGenerator";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STUDIO_PRESETS = [
  {
    id: "new_year",
    label: "New Year 2027",
    templateType: "classic",
    occasionTitle: "Happy New Year!",
    rightTitleTop: "Happy",
    rightTitleBottom: "New Year",
    rightBadgeValue: "2027",
    ribbonLine1: "New Year... New Goals...",
    ribbonLine2: "A Stronger Tomorrow",
    eventDate: "",
    eventVenue: "",
    message:
      "May this New Year bring new opportunities, greater success and happiness in your life.\n\nLet us continue our journey together towards a skilled, empowered and brighter future.",
  },
  {
    id: "job_fair",
    label: "Aajeevika Mahotsav",
    templateType: "event",
    occasionTitle: "Aajeevika Mahotsav!",
    rightTitleTop: "Mega",
    rightTitleBottom: "Job Fair",
    rightBadgeValue: "2027",
    ribbonLine1: "Connecting Youth...",
    ribbonLine2: "With Top Employers",
    eventDate: "2027-01-12",
    eventVenue: "Vikas Nagar Center (VNC), Delhi",
    message:
      "We are delighted to invite you to the Swami Vivekananda Aajeevika Mahotsav organized by Saksham Bharti.\n\nPlease carry 2-3 copies of your updated resume and documents for direct interviews.",
  },
  {
    id: "birthday",
    label: "Birthday Wishes",
    templateType: "classic",
    occasionTitle: "Happy Birthday!",
    rightTitleTop: "Warm",
    rightTitleBottom: "Birthday",
    rightBadgeValue: "Wishes",
    ribbonLine1: "Health, Happiness...",
    ribbonLine2: "& Bright Success",
    eventDate: "",
    eventVenue: "",
    message:
      "Warmest birthday wishes from the entire Saksham Bharti family! May this year bring you good health and happiness.\n\nWishing you continued growth, learning and success ahead.",
  },
];

export default function PosterStudio({ contacts = [], onSendWithPoster }) {
  const [presetId, setPresetId] = useState("new_year");
  const [templateType, setTemplateType] = useState(
    STUDIO_PRESETS[0].templateType
  );
  const [occasionTitle, setOccasionTitle] = useState(
    STUDIO_PRESETS[0].occasionTitle
  );
  const [rightTitleTop, setRightTitleTop] = useState(
    STUDIO_PRESETS[0].rightTitleTop
  );
  const [rightTitleBottom, setRightTitleBottom] = useState(
    STUDIO_PRESETS[0].rightTitleBottom
  );
  const [rightBadgeValue, setRightBadgeValue] = useState(
    STUDIO_PRESETS[0].rightBadgeValue
  );
  const [ribbonLine1, setRibbonLine1] = useState(STUDIO_PRESETS[0].ribbonLine1);
  const [ribbonLine2, setRibbonLine2] = useState(STUDIO_PRESETS[0].ribbonLine2);
  const [eventDate, setEventDate] = useState(STUDIO_PRESETS[0].eventDate);
  const [eventVenue, setEventVenue] = useState(STUDIO_PRESETS[0].eventVenue);
  const [message, setMessage] = useState(STUDIO_PRESETS[0].message);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Next Year NGO Occasion + Venue Planner State
  const [planName, setPlanName] = useState("");
  const [planDate, setPlanDate] = useState("");
  const [planVenue, setPlanVenue] = useState("");
  const [repeatYearly, setRepeatYearly] = useState(false);
  const [savedOccasions, setSavedOccasions] = useState([]);
  const [planNotice, setPlanNotice] = useState("");

  const selectedMember =
    contacts.find((c) => String(c.id) === String(selectedMemberId)) || null;

  const loadOccasions = async () => {
    try {
      const res = await fetch(`${API_URL}/occasions`);
      if (res.ok) {
        const data = await res.json();
        setSavedOccasions(Array.isArray(data) ? data : []);
      }
    } catch {
      // Backend offline
    }
  };

  useEffect(() => {
    loadOccasions();
  }, []);

  useEffect(() => {
    let active = true;
    renderPersonalizedPosterBase64({
      templateType,
      occasionTitle,
      rightTitleTop,
      rightTitleBottom,
      rightBadgeValue,
      ribbonLine1,
      ribbonLine2,
      eventDate,
      eventVenue,
      message,
      person: selectedMember,
    })
      .then((url) => {
        if (active) {
          setPreviewUrl(url);
          setErrorMsg("");
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message);
      });

    return () => {
      active = false;
    };
  }, [
    templateType,
    occasionTitle,
    rightTitleTop,
    rightTitleBottom,
    rightBadgeValue,
    ribbonLine1,
    ribbonLine2,
    eventDate,
    eventVenue,
    message,
    selectedMember,
  ]);

  const handleSelectPreset = (p) => {
    setPresetId(p.id);
    setTemplateType(p.templateType || "classic");
    setOccasionTitle(p.occasionTitle);
    setRightTitleTop(p.rightTitleTop);
    setRightTitleBottom(p.rightTitleBottom);
    setRightBadgeValue(p.rightBadgeValue);
    setRibbonLine1(p.ribbonLine1);
    setRibbonLine2(p.ribbonLine2);
    setEventDate(p.eventDate || "");
    setEventVenue(p.eventVenue || "");
    setMessage(p.message);
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `Saksham-Bharti-${presetId}.png`;
    a.click();
  };

  const handleAddPlannedOccasion = async (e) => {
    e.preventDefault();
    if (!planName.trim() || !planDate) return;

    try {
      const res = await fetch(`${API_URL}/occasions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: planName.trim(),
          date: planDate,
          venue: planVenue.trim(),
          repeatYearly,
          templateType: "event",
        }),
      });
      if (res.ok) {
        setPlanName("");
        setPlanDate("");
        setPlanVenue("");
        setRepeatYearly(false);
        setPlanNotice(
          "Occasion saved! Auto-generated text & 4-centres event poster will be sent automatically on this date."
        );
        setTimeout(() => setPlanNotice(""), 4500);
        loadOccasions();
      }
    } catch {
      setPlanNotice("Backend server is offline on port 5000.");
    }
  };

  const handleDeleteOccasion = async (id) => {
    try {
      await fetch(`${API_URL}/occasions/${id}`, { method: "DELETE" });
      loadOccasions();
    } catch {
      // Ignore
    }
  };

  const handleLoadIntoPreview = (occ) => {
    setTemplateType("event");
    setOccasionTitle(occ.title);
    setRightTitleTop("Saksham");
    setRightTitleBottom("Occasion");
    setRightBadgeValue(occ.badgeText || "Event");
    setEventDate(occ.date || "");
    setEventVenue(occ.venue || "");
    setMessage(`${occ.line1}\n\n${occ.line2}`);
  };

  const ngoEvents = savedOccasions.filter((o) => o.source === "NGO Planner");
  const googleEvents = savedOccasions.filter(
    (o) => o.source === "Google Calendar"
  );

  const targetRecipients = selectedMember ? [selectedMember] : contacts;

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.2rem",
          alignItems: "start",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            borderRadius: "12px",
            padding: "1.2rem",
          }}
        >
          <h2 style={{ margin: "0 0 0.3rem", color: "#0b2545", fontSize: "1.1rem" }}>
            Saksham Bharti Poster Studio
          </h2>
          <p style={{ margin: "0 0 0.9rem", color: "#475569", fontSize: "0.82rem" }}>
            Uses <code>public/poster-template.png</code> for wishes and{" "}
            <code>public/event-template.png</code> for events & NGO occasions.
          </p>

          <div
            style={{
              display: "flex",
              gap: "0.4rem",
              flexWrap: "wrap",
              marginBottom: "0.85rem",
            }}
          >
            {STUDIO_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p)}
                style={{
                  padding: "0.38rem 0.7rem",
                  borderRadius: "7px",
                  border:
                    presetId === p.id
                      ? "1.5px solid #2563eb"
                      : "1px solid #cbd5e1",
                  background: presetId === p.id ? "#eff6ff" : "#f8fafc",
                  color: presetId === p.id ? "#1d4ed8" : "#334155",
                  fontWeight: 600,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gap: "0.65rem", marginBottom: "0.95rem" }}>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
                Poster Template Design
              </label>
              <select
                value={templateType}
                onChange={(e) => setTemplateType(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.46rem 0.6rem",
                  borderRadius: "7px",
                  border: "1px solid #cbd5e1",
                  marginTop: "0.18rem",
                }}
              >
                <option value="classic">
                  Classic Greeting Poster (Birthday / New Year)
                </option>
                <option value="event">
                  4-Centres Event Poster (Aajeevika / NGO Occasion)
                </option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
                Preview Personalization for Member
              </label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.46rem 0.6rem",
                  borderRadius: "7px",
                  border: "1px solid #cbd5e1",
                  marginTop: "0.18rem",
                }}
              >
                <option value="">General Group Greeting</option>
                {contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
                Red Script Occasion Title
              </label>
              <input
                type="text"
                value={occasionTitle}
                onChange={(e) => setOccasionTitle(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.46rem 0.6rem",
                  borderRadius: "7px",
                  border: "1px solid #cbd5e1",
                  marginTop: "0.18rem",
                }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "0.45rem",
              }}
            >
              <div>
                <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#334155" }}>
                  Right Top
                </label>
                <input
                  type="text"
                  value={rightTitleTop}
                  onChange={(e) => setRightTitleTop(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.42rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#334155" }}>
                  Right Sub
                </label>
                <input
                  type="text"
                  value={rightTitleBottom}
                  onChange={(e) => setRightTitleBottom(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.42rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#334155" }}>
                  Gold Highlight
                </label>
                <input
                  type="text"
                  value={rightBadgeValue}
                  onChange={(e) => setRightBadgeValue(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.42rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>
            </div>

            {templateType === "event" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1.4fr",
                  gap: "0.45rem",
                }}
              >
                <div>
                  <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#334155" }}>
                    Event Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 12 Jan 2027"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.42rem",
                      borderRadius: "7px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "#334155" }}>
                    Event Venue
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Vikas Nagar (VNC)"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.42rem",
                      borderRadius: "7px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
                Poster Message Text (2 Short Paragraphs)
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.5rem 0.6rem",
                  borderRadius: "7px",
                  border: "1px solid #cbd5e1",
                  marginTop: "0.18rem",
                  fontFamily: "inherit",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-saffron"
              onClick={() =>
                onSendWithPoster(previewUrl, occasionTitle, targetRecipients)
              }
            >
              Send Poster ({targetRecipients.length})
            </button>
            <button type="button" className="btn-outline" onClick={handleDownload}>
              Download PNG
            </button>
          </div>
        </div>

        {/* Compact Live Poster Preview Card */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            borderRadius: "12px",
            padding: "1rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.65rem",
            }}
          >
            <h3 style={{ margin: 0, color: "#0b2545", fontSize: "0.98rem" }}>
              Live Poster Preview
            </h3>
            <span style={{ fontSize: "0.74rem", color: "#64748b", fontWeight: 600 }}>
              {templateType === "event" ? "4-Centres Event Format" : "Classic Format"}
            </span>
          </div>

          {errorMsg ? (
            <div style={{ color: "#b91c1c", fontSize: "0.84rem" }}>{errorMsg}</div>
          ) : (
            previewUrl && (
              <div
                style={{
                  width: "100%",
                  height: "430px",
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.5rem",
                  overflow: "hidden",
                }}
              >
                <img
                  src={previewUrl}
                  alt="Live Poster Preview"
                  style={{
                    maxHeight: "100%",
                    maxWidth: "100%",
                    width: "auto",
                    height: "auto",
                    objectFit: "contain",
                    borderRadius: "6px",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.12)",
                  }}
                />
              </div>
            )
          )}

          {/* Direct Action Bar right under preview */}
          <div
            style={{
              width: "100%",
              display: "flex",
              gap: "0.6rem",
              marginTop: "0.85rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className="btn-saffron"
              disabled={!previewUrl}
              onClick={() =>
                onSendWithPoster(previewUrl, occasionTitle, targetRecipients)
              }
            >
              Send Poster Now ({targetRecipients.length})
            </button>
            <button
              type="button"
              className="btn-outline"
              disabled={!previewUrl}
              onClick={handleDownload}
            >
              Download PNG
            </button>
          </div>
        </div>
      </div>

      {/* Next Year NGO Occasion & Venue Auto-Scheduler */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: "12px",
          padding: "1.2rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "0.85rem",
          }}
        >
          <div>
            <h3 style={{ margin: 0, color: "#0b2545", fontSize: "1.05rem" }}>
              Next Year NGO Occasion & Venue Auto-Scheduler
            </h3>
            <p style={{ margin: "0.2rem 0 0", color: "#475569", fontSize: "0.82rem" }}>
              Enter only Occasion Name, Date, and Venue. Text & 4-centres event poster
              are generated automatically and dispatched on that date alongside Google
              Calendar holidays & member birthdays.
            </p>
          </div>
          <span
            style={{
              background: "#eff6ff",
              color: "#1d4ed8",
              border: "1px solid #bfdbfe",
              padding: "0.3rem 0.7rem",
              borderRadius: "999px",
              fontSize: "0.76rem",
              fontWeight: 700,
            }}
          >
            Google Calendar Synced: {googleEvents.length} Holidays
          </span>
        </div>

        <form
          onSubmit={handleAddPlannedOccasion}
          style={{
            display: "grid",
            gridTemplateColumns: "1.3fr 0.9fr 1.3fr auto",
            gap: "0.65rem",
            alignItems: "end",
            marginBottom: "0.9rem",
          }}
        >
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
              Occasion Name *
            </label>
            <input
              type="text"
              placeholder="e.g., Aajeevika Mahotsav / Annual Function"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "0.48rem 0.6rem",
                borderRadius: "7px",
                border: "1px solid #cbd5e1",
                marginTop: "0.18rem",
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
              Event Date *
            </label>
            <input
              type="date"
              value={planDate}
              onChange={(e) => setPlanDate(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "0.48rem 0.6rem",
                borderRadius: "7px",
                border: "1px solid #cbd5e1",
                marginTop: "0.18rem",
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#334155" }}>
              Venue *
            </label>
            <input
              type="text"
              placeholder="e.g., Shivaji College Auditorium, Raja Garden"
              value={planVenue}
              onChange={(e) => setPlanVenue(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "0.48rem 0.6rem",
                borderRadius: "7px",
                border: "1px solid #cbd5e1",
                marginTop: "0.18rem",
              }}
            />
          </div>

          <button type="submit" className="btn-navy" style={{ height: "38px" }}>
            + Save Auto Occasion
          </button>
        </form>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "0.8rem",
            color: "#334155",
            marginBottom: "0.8rem",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={repeatYearly}
            onChange={(e) => setRepeatYearly(e.target.checked)}
          />
          Repeat every year on this date & month
        </label>

        {planNotice && (
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #86efac",
              color: "#166534",
              padding: "0.5rem 0.75rem",
              borderRadius: "7px",
              fontSize: "0.82rem",
              fontWeight: 600,
              marginBottom: "0.8rem",
            }}
          >
            {planNotice}
          </div>
        )}

        {ngoEvents.length > 0 && (
          <div style={{ display: "grid", gap: "0.5rem" }}>
            <strong style={{ fontSize: "0.84rem", color: "#0b2545" }}>
              Scheduled NGO Occasions ({ngoEvents.length})
            </strong>
            {ngoEvents.map((occ) => (
              <div
                key={occ.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.6rem 0.8rem",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  gap: "0.6rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <strong style={{ color: "#0f172a", fontSize: "0.88rem" }}>
                    {occ.title}
                  </strong>{" "}
                  <span style={{ fontSize: "0.8rem", color: "#1d4ed8", fontWeight: 700 }}>
                    - {occ.date}
                  </span>
                  {occ.venue && (
                    <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                      Venue: {occ.venue}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "0.45rem" }}>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => handleLoadIntoPreview(occ)}
                  >
                    Preview Poster
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => handleDeleteOccasion(occ.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}