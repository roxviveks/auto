import { useState, useEffect } from "react";
import {
  renderPersonalizedPosterBase64,
  GRADIENT_THEMES,
} from "../utils/posterGenerator";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const THEME_IDS = Object.keys(GRADIENT_THEMES);

const STUDIO_PRESETS = [
  {
    id: "new_year",
    label: "New Year 2027",
    templateType: "classic",
    gradientThemeId: "sunset_indigo",
    occasionTitle: "Happy New Year!",
    rightTitleTop: "Happy",
    rightTitleBottom: "New Year",
    rightBadgeValue: "2027",
    ribbonLine1: "New Year... New Goals...",
    ribbonLine2: "A Stronger Tomorrow",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    message:
      "May this New Year bring new opportunities, greater success and happiness in your life.\n\nLet us continue our journey together towards a skilled, empowered and brighter future.",
  },
  {
    id: "job_fair",
    label: "Aajeevika Mahotsav",
    templateType: "event",
    gradientThemeId: "ocean_amber",
    occasionTitle: "Aajeevika Mahotsav!",
    rightTitleTop: "Mega",
    rightTitleBottom: "Job Fair",
    rightBadgeValue: "2027",
    ribbonLine1: "Connecting Youth...",
    ribbonLine2: "With Top Employers",
    eventDate: "2027-01-12",
    eventTime: "10:00 AM - 04:00 PM",
    eventVenue: "Vikas Nagar Center (VNC), Delhi",
    message:
      "We are delighted to invite you to the Swami Vivekananda Aajeevika Mahotsav organized by Saksham Bharti.\n\nPlease carry 2-3 copies of your updated resume and documents for direct interviews.",
  },
  {
    id: "birthday",
    label: "Birthday Wishes",
    templateType: "classic",
    gradientThemeId: "royal_magenta",
    occasionTitle: "Happy Birthday!",
    rightTitleTop: "Warm",
    rightTitleBottom: "Birthday",
    rightBadgeValue: "Wishes",
    ribbonLine1: "Health, Happiness...",
    ribbonLine2: "& Bright Success",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    message:
      "Warmest birthday wishes from the entire Saksham Bharti family! May this year bring you good health and happiness.\n\nWishing you continued growth, learning and success ahead.",
  },
];

function generateFreshEventContent(
  rawName,
  { date = "", time = "", venue = "", variant = 0 } = {}
) {
  const cleanName = String(rawName || "Special NGO Event").trim();
  const year = String(new Date().getFullYear());
  const isFestival =
    /diwali|holi|eid|navratri|dussehra|christmas|new\s*year|independence|republic|jayanti|fest|utsav/i.test(
      cleanName
    );

  const messageVariants = [
    [
      `You are cordially invited to ${cleanName} organized by Saksham Bharti Skill Development Training Center.`,
      `Join us to celebrate youth empowerment, practical learning, and bright career opportunities across our Delhi centers.`,
    ],
    [
      `Warm greetings from Saksham Bharti! We are thrilled to announce ${cleanName} for all our students, faculty, and supporters.`,
      `Your presence and active participation will make this initiative truly memorable and impactful.`,
    ],
    [
      `Saksham Bharti warmly invites you to be a part of ${cleanName} — a special initiative dedicated to skill excellence and community growth.`,
      `Come connect, learn, and take another confident step towards a brighter, self-reliant future.`,
    ],
    [
      `Celebrate the spirit of learning and togetherness with Saksham Bharti at ${cleanName}!`,
      `We look forward to welcoming you and sharing inspiring moments with our entire training family.`,
    ],
  ];

  const ribbonVariants = [
    ["Empowering Youth...", "Building Bright Futures"],
    ["Learn • Skill • Grow...", "Together With Saksham Bharti"],
    ["New Opportunities...", "A Stronger Tomorrow"],
    ["Inspiring Excellence...", "Transforming Lives"],
  ];

  const selectedParas = messageVariants[variant % messageVariants.length];
  const selectedRibbon = ribbonVariants[variant % ribbonVariants.length];
  const nextThemeId = THEME_IDS[variant % THEME_IDS.length];

  const detailsParts = [];
  if (date) detailsParts.push(`Date: ${date}`);
  if (time) detailsParts.push(`Time: ${time}`);
  if (venue) detailsParts.push(`Venue: ${venue}`);

  const fullMessage =
    detailsParts.length > 0
      ? `${selectedParas.join("\n\n")}\n\n${detailsParts.join(" | ")}`
      : selectedParas.join("\n\n");

  return {
    templateType: isFestival && !venue && !time ? "classic" : "event",
    gradientThemeId: nextThemeId,
    occasionTitle: cleanName.endsWith("!") ? cleanName : `${cleanName}!`,
    rightTitleTop: isFestival ? "Warm" : "Saksham",
    rightTitleBottom: isFestival ? "Greetings" : "Event",
    rightBadgeValue: date ? date.slice(0, 4) : year,
    ribbonLine1: selectedRibbon[0],
    ribbonLine2: selectedRibbon[1],
    message: fullMessage,
  };
}

export default function PosterStudio({ contacts = [], onSendWithPoster }) {
  const [presetId, setPresetId] = useState("new_year");
  const [templateType, setTemplateType] = useState(
    STUDIO_PRESETS[0].templateType
  );
  const [gradientThemeId, setGradientThemeId] = useState(
    STUDIO_PRESETS[0].gradientThemeId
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
  const [eventTime, setEventTime] = useState(STUDIO_PRESETS[0].eventTime);
  const [eventVenue, setEventVenue] = useState(STUDIO_PRESETS[0].eventVenue);
  const [message, setMessage] = useState(STUDIO_PRESETS[0].message);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [regenCount, setRegenCount] = useState(0);
  const [isFadeAnimating, setIsFadeAnimating] = useState(false);

  const [planName, setPlanName] = useState("");
  const [planDate, setPlanDate] = useState("");
  const [planTime, setPlanTime] = useState("");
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
    setIsFadeAnimating(true);

    renderPersonalizedPosterBase64({
      templateType,
      gradientThemeId,
      occasionTitle,
      rightTitleTop,
      rightTitleBottom,
      rightBadgeValue,
      ribbonLine1,
      ribbonLine2,
      eventDate,
      eventTime,
      eventVenue,
      message,
      person: selectedMember,
    })
      .then((url) => {
        if (active) {
          setPreviewUrl(url);
          setErrorMsg("");
          setTimeout(() => setIsFadeAnimating(false), 180);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err.message);
          setIsFadeAnimating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    templateType,
    gradientThemeId,
    occasionTitle,
    rightTitleTop,
    rightTitleBottom,
    rightBadgeValue,
    ribbonLine1,
    ribbonLine2,
    eventDate,
    eventTime,
    eventVenue,
    message,
    selectedMember,
  ]);

  const handleSelectPreset = (p) => {
    setPresetId(p.id);
    setTemplateType(p.templateType || "classic");
    setGradientThemeId(p.gradientThemeId || "sunset_indigo");
    setOccasionTitle(p.occasionTitle);
    setRightTitleTop(p.rightTitleTop);
    setRightTitleBottom(p.rightTitleBottom);
    setRightBadgeValue(p.rightBadgeValue);
    setRibbonLine1(p.ribbonLine1);
    setRibbonLine2(p.ribbonLine2);
    setEventDate(p.eventDate || "");
    setEventTime(p.eventTime || "");
    setEventVenue(p.eventVenue || "");
    setMessage(p.message);
  };

  const handleRegeneratePoster = () => {
    const nextVariant = regenCount + 1;
    setRegenCount(nextVariant);
    const baseTitle = occasionTitle.replace(/!+$/, "") || "Special NGO Event";
    const generated = generateFreshEventContent(baseTitle, {
      date: eventDate,
      time: eventTime,
      venue: eventVenue,
      variant: nextVariant,
    });

    setPresetId("custom_ai");
    setTemplateType(generated.templateType);
    setGradientThemeId(generated.gradientThemeId);
    setOccasionTitle(generated.occasionTitle);
    setRightTitleTop(generated.rightTitleTop);
    setRightTitleBottom(generated.rightTitleBottom);
    setRightBadgeValue(generated.rightBadgeValue);
    setRibbonLine1(generated.ribbonLine1);
    setRibbonLine2(generated.ribbonLine2);
    setMessage(generated.message);
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `Saksham-Bharti-${occasionTitle
      .replace(/[^a-z0-9]+/gi, "-")
      .toLowerCase()}.jpg`;
    a.click();
  };

  const handleAddPlannedOccasion = async (e) => {
    e.preventDefault();
    if (!planName.trim()) return;

    const targetDate = planDate || new Date().toISOString().slice(0, 10);
    const nextVariant = regenCount + 1;
    setRegenCount(nextVariant);

    const generated = generateFreshEventContent(planName.trim(), {
      date: planDate,
      time: planTime,
      venue: planVenue,
      variant: nextVariant,
    });

    setEventDate(planDate);
    setEventTime(planTime);
    setEventVenue(planVenue);
    setTemplateType("event");
    setGradientThemeId(generated.gradientThemeId);
    setOccasionTitle(generated.occasionTitle);
    setRightTitleTop(generated.rightTitleTop);
    setRightTitleBottom(generated.rightTitleBottom);
    setRightBadgeValue(generated.rightBadgeValue);
    setRibbonLine1(generated.ribbonLine1);
    setRibbonLine2(generated.ribbonLine2);
    setMessage(generated.message);

    try {
      const res = await fetch(`${API_URL}/occasions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: planName.trim(),
          date: targetDate,
          time: planTime.trim(),
          venue: planVenue.trim(),
          repeatYearly,
          templateType: "event",
        }),
      });
      if (res.ok) {
        setPlanName("");
        setPlanDate("");
        setPlanTime("");
        setPlanVenue("");
        setRepeatYearly(false);
        setPlanNotice("Occasion saved and loaded into Live Preview.");
        setTimeout(() => setPlanNotice(""), 5000);
        loadOccasions();
      }
    } catch {
      setPlanNotice(
        "Preview generated! Connect the backend server to save it to the auto-scheduler."
      );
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
    setEventTime(occ.time || "");
    setEventVenue(occ.venue || "");
    setMessage(`${occ.line1}\n\n${occ.line2}`);
  };

  const ngoEvents = savedOccasions.filter((o) => o.source === "NGO Planner");
  const googleEvents = savedOccasions.filter(
    (o) => o.source === "Google Calendar"
  );

  const targetRecipients = selectedMember ? [selectedMember] : contacts;

  const fieldLabel = {
    display: "block",
    fontSize: "0.73rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    color: "#0b1f44",
    marginBottom: "0.24rem",
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {/* Custom Poster Designer + Live Preview */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.2rem",
          alignItems: "start",
        }}
      >
        <div className="card">
          <h2 style={{ margin: "0 0 0.25rem", fontSize: "1.1rem" }}>
            Custom Poster Designer
          </h2>
          <p
            style={{
              margin: "0 0 0.9rem",
              color: "#475569",
              fontSize: "0.82rem",
            }}
          >
            Compose branded artwork with live preview & official Saksham Bharti
            circular logo.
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
                  padding: "0.38rem 0.78rem",
                  borderRadius: "999px",
                  border:
                    presetId === p.id
                      ? "1.5px solid #1d4ed8"
                      : "1.5px solid #cbd5e1",
                  background: presetId === p.id ? "#1d4ed8" : "#f8fafc",
                  color: presetId === p.id ? "#ffffff" : "#0b1f44",
                  fontWeight: 700,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            style={{ display: "grid", gap: "0.65rem", marginBottom: "0.95rem" }}
          >
            <div className="form-row">
              <div>
                <label style={fieldLabel}>Template Layout</label>
                <select
                  value={templateType}
                  onChange={(e) => setTemplateType(e.target.value)}
                >
                  <option value="classic">Classic Greeting (Landscape)</option>
                  <option value="event">4-Centres Event / Occasion</option>
                </select>
              </div>

              <div>
                <label style={fieldLabel}>Background Theme</label>
                <select
                  value={gradientThemeId}
                  onChange={(e) => setGradientThemeId(e.target.value)}
                >
                  {Object.values(GRADIENT_THEMES).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={fieldLabel}>Recipient Name Preview</label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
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
              <label style={fieldLabel}>Occasion / Event Heading</label>
              <input
                type="text"
                value={occasionTitle}
                onChange={(e) => setOccasionTitle(e.target.value)}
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
                <label style={fieldLabel}>Badge Top</label>
                <input
                  type="text"
                  value={rightTitleTop}
                  onChange={(e) => setRightTitleTop(e.target.value)}
                />
              </div>
              <div>
                <label style={fieldLabel}>Badge Sub</label>
                <input
                  type="text"
                  value={rightTitleBottom}
                  onChange={(e) => setRightTitleBottom(e.target.value)}
                />
              </div>
              <div>
                <label style={fieldLabel}>Year / Highlight</label>
                <input
                  type="text"
                  value={rightBadgeValue}
                  onChange={(e) => setRightBadgeValue(e.target.value)}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1.3fr",
                gap: "0.45rem",
              }}
            >
              <div>
                <label style={fieldLabel}>Date (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., 12 Jan 2027"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>
              <div>
                <label style={fieldLabel}>Time (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., 10:00 AM"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                />
              </div>
              <div>
                <label style={fieldLabel}>Venue (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., Vikas Nagar (VNC)"
                  value={eventVenue}
                  onChange={(e) => setEventVenue(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={fieldLabel}>Greeting / Invitation Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-saffron"
              disabled={!previewUrl || targetRecipients.length === 0}
              onClick={() =>
                onSendWithPoster(previewUrl, occasionTitle, targetRecipients)
              }
            >
              Send Poster ({targetRecipients.length})
            </button>
            <button
              type="button"
              className="btn-blue"
              onClick={handleRegeneratePoster}
            >
              Regenerate Design & Text
            </button>
            <button
              type="button"
              className="btn-outline"
              disabled={!previewUrl}
              onClick={handleDownload}
            >
              DOWNLOAD
            </button>
          </div>
        </div>

        {/* Live Poster Studio Preview Card */}
        <div
          className="card"
          style={{
            background: "#eff6ff",
            borderColor: "#93c5fd",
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
            <h3 style={{ margin: 0, fontSize: "1rem" }}>Poster Studio Preview</h3>
            <span
              style={{ fontSize: "0.74rem", color: "#1d4ed8", fontWeight: 700 }}
            >
              {templateType === "event"
                ? "4-Centres Event Format"
                : "Classic Format"}
            </span>
          </div>

          {errorMsg ? (
            <div className="auth-error">{errorMsg}</div>
          ) : (
            previewUrl && (
              <div
                style={{
                  width: "100%",
                  height: "430px",
                  background: "#ffffff",
                  border: "1.5px solid #bfdbfe",
                  borderRadius: "14px",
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
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(11, 31, 68, 0.14)",
                    opacity: isFadeAnimating ? 0.55 : 1,
                    transform: isFadeAnimating ? "scale(0.985)" : "scale(1)",
                    transition: "opacity 0.22s ease, transform 0.22s ease",
                  }}
                />
              </div>
            )
          )}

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
              className="btn-blue"
              onClick={handleRegeneratePoster}
            >
              Regenerate Poster
            </button>
            <button
              type="button"
              className="btn-saffron"
              disabled={!previewUrl || targetRecipients.length === 0}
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
              DOWNLOAD
            </button>
          </div>
        </div>
      </div>

      {/* NGO Occasion & Event Auto-Scheduler */}
      <div className="card">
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
            <h3 style={{ margin: 0, fontSize: "1.05rem" }}>
              NGO Occasion & Event Auto-Scheduler
            </h3>
            <p
              style={{
                margin: "0.2rem 0 0",
                color: "#475569",
                fontSize: "0.82rem",
              }}
            >
              Plan personal, national, religious, and organization-specific
              greetings.
            </p>
          </div>
          <span className="badge">
            Google Calendar Synced: {googleEvents.length} Holidays
          </span>
        </div>

        <form
          onSubmit={handleAddPlannedOccasion}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.65rem",
            alignItems: "end",
            marginBottom: "0.9rem",
          }}
        >
          <div>
            <label style={fieldLabel}>Occasion / Event Name *</label>
            <input
              type="text"
              placeholder="e.g., Aajeevika Mahotsav / Annual Function"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={fieldLabel}>Event Date (Optional)</label>
            <input
              type="date"
              value={planDate}
              onChange={(e) => setPlanDate(e.target.value)}
            />
          </div>

          <div>
            <label style={fieldLabel}>Time (Optional)</label>
            <input
              type="text"
              placeholder="e.g., 10:00 AM - 04:00 PM"
              value={planTime}
              onChange={(e) => setPlanTime(e.target.value)}
            />
          </div>

          <div>
            <label style={fieldLabel}>Place / Venue (Optional)</label>
            <input
              type="text"
              placeholder="e.g., Shivaji College Auditorium"
              value={planVenue}
              onChange={(e) => setPlanVenue(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-blue">
            + ADD EVENT
          </button>
        </form>

        <label
          className="checkbox-label"
          style={{ color: "#475569", marginBottom: "0.8rem" }}
        >
          <input
            type="checkbox"
            checked={repeatYearly}
            onChange={(e) => setRepeatYearly(e.target.checked)}
          />
          Repeat every year on this date & month
        </label>

        {planNotice && <div className="auth-success">{planNotice}</div>}

        {ngoEvents.length > 0 && (
          <div style={{ display: "grid", gap: "0.5rem" }}>
            <strong style={{ fontSize: "0.84rem", color: "#0b1f44" }}>
              Scheduled NGO Occasions ({ngoEvents.length})
            </strong>
            {ngoEvents.map((occ) => (
              <div
                key={occ.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.65rem 0.85rem",
                  borderRadius: "12px",
                  border: "1.5px solid #cbd5e1",
                  background: "#f8fafc",
                  gap: "0.6rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <strong style={{ color: "#0b1f44", fontSize: "0.88rem" }}>
                    {occ.title}
                  </strong>{" "}
                  {occ.date && (
                    <span
                      style={{
                        fontSize: "0.8rem",
                        color: "#1d4ed8",
                        fontWeight: 700,
                      }}
                    >
                      • {occ.date}
                    </span>
                  )}
                  {(occ.time || occ.venue) && (
                    <div style={{ fontSize: "0.78rem", color: "#475569" }}>
                      {[
                        occ.time ? `Time: ${occ.time}` : "",
                        occ.venue ? `Venue: ${occ.venue}` : "",
                      ]
                        .filter(Boolean)
                        .join("  |  ")}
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