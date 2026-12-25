import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STUDIO_PRESETS = [
  {
    id: "new_year",
    label: "New Year 2027",
    templateType: "occasion",
    occasionTitle: "Happy New Year 2027!",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    message:
      "May this New Year bring new opportunities, greater success, and happiness in your life. Let us continue our journey together towards a skilled, empowered, and brighter future.",
  },
  {
    id: "job_fair",
    label: "Aajeevika Mahotsav",
    templateType: "event",
    occasionTitle: "Aajeevika Mahotsav - Job Fair",
    eventDate: "2027-01-21",
    eventTime: "10:00 AM - 04:00 PM",
    eventVenue: "Vikas Nagar Center (VNC), Delhi",
    message:
      "We are delighted to invite you to the Swami Vivekananda Aajeevika Mahotsav organized by Saksham Bharti. Please carry 2-3 copies of your updated resume and documents for direct interviews.",
  },
  {
    id: "birthday",
    label: "Birthday Wishes",
    templateType: "occasion",
    occasionTitle: "Happy Birthday!",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    message:
      "Warmest birthday wishes from the entire Saksham Bharti family! May this year bring you good health, happiness, continued growth, and bright success ahead.",
  },
];

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDecorativeDivider(ctx, cx, y, halfWidth, color = "#D4AF37") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx - 18, y);
  ctx.moveTo(cx + 18, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, y - 7);
  ctx.lineTo(cx + 8, y);
  ctx.lineTo(cx, y + 7);
  ctx.lineTo(cx - 8, y);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx - 26, y, 3, 0, Math.PI * 2);
  ctx.arc(cx + 26, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawConfettiAndSparkles(
  ctx,
  cardLeft,
  cardTop,
  cardW,
  cardH,
  isBirthday,
  isNewYear
) {
  ctx.save();
  const colors = isBirthday
    ? ["#F59E0B", "#EC4899", "#3B82F6", "#10B981", "#8B5CF6"]
    : ["#D4AF37", "#F59E0B", "#1D4ED8", "#0F2B6B"];

  const spots = [
    [0.07, 0.12],
    [0.14, 0.07],
    [0.93, 0.12],
    [0.86, 0.07],
    [0.06, 0.34],
    [0.94, 0.34],
    [0.06, 0.62],
    [0.94, 0.62],
    [0.08, 0.84],
    [0.15, 0.90],
    [0.92, 0.84],
    [0.85, 0.90],
  ];

  spots.forEach(([rx, ry], i) => {
    const x = cardLeft + cardW * rx;
    const y = cardTop + cardH * ry;
    const color = colors[i % colors.length];
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.78;

    if (i % 2 === 0) {
      const r = isBirthday ? 14 : 13;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.32;
        const angle = (k * Math.PI) / 4;
        const px = x + Math.cos(angle) * rad;
        const py = y + Math.sin(angle) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  if (isBirthday) {
    const drawBalloon = (bx, by, br, color) => {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(bx, by, br * 0.82, br, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, by + br);
      ctx.quadraticCurveTo(bx - 8, by + br + 22, bx + 5, by + br + 44);
      ctx.stroke();
      ctx.restore();
    };
    drawBalloon(cardLeft + cardW * 0.11, cardTop + cardH * 0.72, 36, "#EC4899");
    drawBalloon(cardLeft + cardW * 0.18, cardTop + cardH * 0.78, 28, "#F59E0B");
    drawBalloon(cardLeft + cardW * 0.89, cardTop + cardH * 0.72, 36, "#3B82F6");
    drawBalloon(cardLeft + cardW * 0.82, cardTop + cardH * 0.78, 28, "#10B981");
  }

  if (isNewYear) {
    const drawBurst = (fx, fy, radius, color) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2.5;
      for (let a = 0; a < 12; a++) {
        const ang = (a * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(
          fx + Math.cos(ang) * (radius * 0.25),
          fy + Math.sin(ang) * (radius * 0.25)
        );
        ctx.lineTo(fx + Math.cos(ang) * radius, fy + Math.sin(ang) * radius);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawBurst(cardLeft + cardW * 0.12, cardTop + cardH * 0.22, 42, "#D4AF37");
    drawBurst(cardLeft + cardW * 0.88, cardTop + cardH * 0.22, 42, "#F59E0B");
    drawBurst(cardLeft + cardW * 0.14, cardTop + cardH * 0.78, 34, "#1D4ED8");
    drawBurst(cardLeft + cardW * 0.86, cardTop + cardH * 0.78, 34, "#D4AF37");
  }

  ctx.restore();
}

function drawStudioPoster({
  templateType = "occasion",
  occasionTitle = "",
  eventDate = "",
  eventTime = "",
  eventVenue = "",
  message = "",
  person = null,
}) {
  return new Promise((resolve, reject) => {
    const templatePath =
      templateType === "event" ? "/event.jpeg" : "/occasion.jpeg";
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const W = img.naturalWidth || 1080;
      const H = img.naturalHeight || 1350;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(img, 0, 0, W, H);

      const cx = W / 2;
      const isEvent = templateType === "event";
      const isBirthday = /birthday|bday/i.test(occasionTitle);
      const isNewYear = /new\s*year|2027/i.test(occasionTitle);

      // 1. HEADING (event.jpeg = white box, occasion.jpeg = blue ribbon exact center)
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (isEvent) {
        const headingSize = Math.round(W * 0.036);
        ctx.font = `800 ${headingSize}px "Segoe UI", Arial, sans-serif`;
        ctx.fillStyle = "#0F2B6B";
        ctx.fillText(
          String(occasionTitle || "Special Event").trim(),
          cx,
          H * 0.218,
          W * 0.42
        );
      } else {
        const headingSize = Math.round(W * 0.044);
        ctx.font = `800 ${headingSize}px "Segoe UI", Georgia, Arial, sans-serif`;
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 6;
        ctx.fillText(
          String(occasionTitle || "Special Occasion").trim(),
          cx,
          H * 0.230,
          W * 0.48
        );
      }
      ctx.restore();

      // Card inner bounds
      const cardLeft = W * 0.11;
      const cardTop = H * 0.295;
      const cardW = W * 0.78;
      const cardH = H * 0.445;
      const safeW = cardW * 0.84;

      // 2. DECORATIVE GRAPHICS / ARTWORK INSIDE CARD
      drawConfettiAndSparkles(
        ctx,
        cardLeft,
        cardTop,
        cardW,
        cardH,
        isBirthday,
        isNewYear
      );

      // 3. SUBTITLE / SALUTATION (Vertically balanced in center)
      let cursorY = cardTop + cardH * (isEvent ? 0.17 : 0.18);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const isFemale =
        String(person?.gender || "Male").toLowerCase() === "female";
      const honorific = isFemale ? "Mam" : "Sir";
      const role = String(person?.role || "").toLowerCase();
      const salutation = person?.name
        ? role.includes("student") || role.includes("trainee")
          ? `Dear ${person.name},`
          : role.includes("leader") || role.includes("director")
          ? `Most Respected ${person.name} ${honorific},`
          : `Respected ${person.name} ${honorific},`
        : isBirthday
        ? "Warmest Birthday Wishes!"
        : isNewYear
        ? "Wishing You a Prosperous 2027!"
        : "Warm Greetings from Saksham Bharti!";

      ctx.fillStyle = "#C2410C";
      const salSize = Math.round(W * 0.043);
      ctx.font = `italic 800 ${salSize}px Georgia, "Palatino Linotype", serif`;
      ctx.fillText(salutation, cx, cursorY, safeW);

      drawDecorativeDivider(
        ctx,
        cx,
        cursorY + H * 0.036,
        cardW * 0.28,
        "#D4AF37"
      );
      cursorY += H * 0.09;

      // 4. MAIN MESSAGE BODY
      const plainMsg = String(message || "")
        .replace(/\*/g, "")
        .replace(/\s+/g, " ")
        .trim();
      const bodySize = Math.round(W * (isEvent ? 0.031 : 0.034));
      ctx.fillStyle = "#0F2B6B";
      ctx.font = `700 ${bodySize}px "Segoe UI", Arial, sans-serif`;

      const msgLines = wrapCanvasText(ctx, plainMsg, safeW);
      const lineStep = bodySize * 1.56;
      msgLines.slice(0, 5).forEach((ln, idx) => {
        ctx.fillText(ln, cx, cursorY + idx * lineStep);
      });

      // 5. EVENT DATE / TIME / VENUE INSIDE THE 3 PRE-MADE PILL SLOTS
      if (isEvent) {
        const pillY = H * 0.771;
        const metaSize = Math.round(W * 0.0195);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#0F2B6B";
        ctx.font = `700 ${metaSize}px "Segoe UI", Arial, sans-serif`;

        if (eventDate?.trim()) {
          ctx.fillText(eventDate.trim(), W * 0.245, pillY, W * 0.17);
        }
        if (eventTime?.trim()) {
          ctx.fillText(eventTime.trim(), W * 0.515, pillY, W * 0.17);
        }
        if (eventVenue?.trim()) {
          const venueLines = wrapCanvasText(ctx, eventVenue.trim(), W * 0.19);
          if (venueLines.length >= 2) {
            const lineH = metaSize * 1.18;
            ctx.fillText(venueLines[0], W * 0.79, pillY - lineH / 2, W * 0.19);
            ctx.fillText(
              venueLines.slice(1).join(" "),
              W * 0.79,
              pillY + lineH / 2,
              W * 0.19
            );
          } else {
            ctx.fillText(venueLines[0], W * 0.79, pillY, W * 0.19);
          }
        }
        ctx.restore();
      }

      // 6. BOTTOM SIGNATURE STRIP
      const sigY = cardTop + cardH - H * 0.068;
      drawDecorativeDivider(ctx, cx, sigY - H * 0.032, cardW * 0.26, "#CBD5E1");
      ctx.fillStyle = "#334155";
      ctx.font = `italic 700 ${Math.round(W * 0.029)}px Georgia, serif`;
      ctx.fillText("With Warm Wishes,", cx, sigY);
      ctx.fillStyle = "#0F2B6B";
      ctx.font = `800 ${Math.round(W * 0.034)}px "Segoe UI", Arial, sans-serif`;
      ctx.fillText("Team Saksham Bharti", cx, sigY + H * 0.034);

      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };

    img.onerror = () => {
      reject(
        new Error(
          `Template image "${templatePath}" not found in the public/ folder.`
        )
      );
    };

    img.src = templatePath;
  });
}

function generateFreshEventContent(
  rawName,
  { date = "", time = "", venue = "", variant = 0 } = {}
) {
  const cleanName = String(rawName || "Special NGO Event").trim();
  const messageVariants = [
    `You are cordially invited to ${cleanName} organized by Saksham Bharti Skill Development Training Center. Join us to celebrate youth empowerment and practical learning.`,
    `Warm greetings from Saksham Bharti! We are thrilled to announce ${cleanName} for all our students, faculty, and supporters.`,
    `Saksham Bharti warmly invites you to be a part of ${cleanName} — a special initiative dedicated to skill excellence and community growth.`,
    `Celebrate the spirit of learning and togetherness with Saksham Bharti at ${cleanName}! We look forward to welcoming you.`,
  ];

  return {
    templateType: date || time || venue ? "event" : "occasion",
    occasionTitle: cleanName.endsWith("!") ? cleanName : `${cleanName}!`,
    message: messageVariants[variant % messageVariants.length],
  };
}

export default function PosterStudio({ contacts = [], onSendWithPoster }) {
  const [presetId, setPresetId] = useState("new_year");
  const [templateType, setTemplateType] = useState(
    STUDIO_PRESETS[0].templateType
  );
  const [occasionTitle, setOccasionTitle] = useState(
    STUDIO_PRESETS[0].occasionTitle
  );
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

    drawStudioPoster({
      templateType,
      occasionTitle,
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
    occasionTitle,
    eventDate,
    eventTime,
    eventVenue,
    message,
    selectedMember,
  ]);

  const handleSelectPreset = (p) => {
    setPresetId(p.id);
    setTemplateType(p.templateType || "occasion");
    setOccasionTitle(p.occasionTitle);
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

    setPresetId("custom");
    setTemplateType(generated.templateType);
    setOccasionTitle(generated.occasionTitle);
    setMessage(generated.message);
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `Saksham-Bharti-${occasionTitle
      .replace(/[^a-z0-9]+/gi, "-")
      .toLowerCase()}.jpeg`;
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
    setOccasionTitle(generated.occasionTitle);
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
    setEventDate(occ.date || "");
    setEventTime(occ.time || "");
    setEventVenue(occ.venue || "");
    setMessage(`${occ.line1 || ""}\n\n${occ.line2 || ""}`.trim());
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
            Choose between Normal Occasion and NGO Event portrait templates.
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
                <label style={fieldLabel}>Poster Template</label>
                <select
                  value={templateType}
                  onChange={(e) => setTemplateType(e.target.value)}
                >
                  <option value="occasion">
                    Normal Occasion (occasion.jpeg)
                  </option>
                  <option value="event">NGO Event & Info (event.jpeg)</option>
                </select>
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
            </div>

            <div>
              <label style={fieldLabel}>Occasion / Event Heading</label>
              <input
                type="text"
                value={occasionTitle}
                onChange={(e) => setOccasionTitle(e.target.value)}
              />
            </div>

            {templateType === "event" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1.3fr",
                  gap: "0.45rem",
                }}
              >
                <div>
                  <label style={fieldLabel}>Date</label>
                  <input
                    type="text"
                    placeholder="e.g., 21 Jan 2027"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div>
                  <label style={fieldLabel}>Time</label>
                  <input
                    type="text"
                    placeholder="e.g., 10:00 AM"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                  />
                </div>
                <div>
                  <label style={fieldLabel}>Venue</label>
                  <input
                    type="text"
                    placeholder="e.g., Vikas Nagar (VNC)"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                  />
                </div>
              </div>
            )}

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
              Regenerate Text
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
            <h3 style={{ margin: 0, fontSize: "1rem" }}>
              Poster Studio Preview
            </h3>
            <span
              style={{
                fontSize: "0.74rem",
                color: "#1d4ed8",
                fontWeight: 700,
              }}
            >
              {templateType === "event"
                ? "NGO Event (event.jpeg)"
                : "Normal Occasion (occasion.jpeg)"}
            </span>
          </div>

          {errorMsg ? (
            <div className="auth-error">{errorMsg}</div>
          ) : (
            previewUrl && (
              <div
                style={{
                  width: "100%",
                  height: "460px",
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
              Regenerate Text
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
                      - {occ.date}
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