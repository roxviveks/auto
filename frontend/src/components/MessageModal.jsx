import React, { useState, useEffect } from "react";

const QUICK_TEMPLATES = [
  {
    id: "new_year",
    name: "New Year Greetings",
    posterType: "occasion",
    occasionTitle: "Happy New Year 2027!",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    subject: "Happy New Year 2027 from Saksham Bharti!",
    roleMessages: {
      Leader:
        "*{salutation}*,\n\nWarmest greetings to you and your family for a very *Happy New Year 2027*!\n\nUnder your visionary guidance, *Saksham Bharti* continues to empower youth and create meaningful opportunities across our communities.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Teacher:
        "*{salutation}*,\n\nWarmest wishes to you and your family for a joyful and prosperous *Happy New Year 2027*!\n\nThank you for your dedication, mentorship, and passion for shaping bright futures at *Saksham Bharti Skill Development Training Center*.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Staff:
        "*{salutation}*,\n\nWishing you and your family a very *Happy New Year 2027*!\n\nThank you for your commitment and hard work in keeping our training centers running smoothly every single day.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Students:
        "*{salutation}*,\n\nWishing you and your family a very *Happy New Year 2027*!\n\nMay this new year bring fresh learning opportunities, strong career growth, and great success in your life!\n\nBest Wishes,\n*Team Saksham Bharti*",
    },
  },
  {
    id: "job_fair",
    name: "Aajeevika Mahotsav (Job Fair)",
    posterType: "event",
    occasionTitle: "Aajeevika Mahotsav - Job Fair",
    eventDate: "21 January 2027",
    eventTime: "10:00 AM - 04:00 PM",
    eventVenue: "Saksham Bharti Center / Campus",
    subject: "Invitation: Swami Vivekananda Aajeevika Mahotsav - Saksham Bharti",
    roleMessages: {
      Leader:
        "*{salutation}*,\n\nWe cordially invite you to grace the *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* organized by *Saksham Bharti*.\n\nYour presence and encouragement inspire both our recruiting partners and aspiring youth.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Teacher:
        "*{salutation}*,\n\nWe are excited to invite you to the *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* by *Saksham Bharti*.\n\nKindly guide your students to carry *2-3 copies of their updated resume* and required documents for direct employer interviews.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Staff:
        "*{salutation}*,\n\nPlease note the schedule for the upcoming *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* organized by *Saksham Bharti*.\n\nYour coordination at the registration and employer desks will be key to making this placement drive a grand success.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Students:
        "*{salutation}*,\n\nBig career opportunity! You are invited to the *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* organized by *Saksham Bharti*!\n\nPlease bring *2-3 copies of your updated resume*, ID proof, and academic certificates for direct interviews with top companies.\n\nBest Wishes,\n*Team Saksham Bharti*",
    },
  },
  {
    id: "birthday",
    name: "Birthday Wishes",
    posterType: "occasion",
    occasionTitle: "Happy Birthday!",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    subject: "Warm Birthday Wishes from Saksham Bharti!",
    roleMessages: {
      Leader:
        "*{salutation}*,\n\nWarmest birthday wishes from the entire *Saksham Bharti* family!\n\nMay you be blessed with good health, joy, and continued strength to inspire countless lives.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Teacher:
        "*{salutation}*,\n\nWishing you a very *Happy Birthday*!\n\nThank you for being an inspiring mentor to our students. May this year bring you wonderful health, happiness, and success!\n\nWarm Regards,\n*Team Saksham Bharti*",
      Staff:
        "*{salutation}*,\n\nWarmest wishes for a very *Happy Birthday*!\n\nMay your year ahead be filled with good health, happiness, and prosperity. Thank you for being a valued part of *Saksham Bharti*!\n\nWarm Regards,\n*Team Saksham Bharti*",
      Students:
        "*{salutation}*,\n\nWishing you a super *Happy Birthday*!\n\nMay this year bring you great learning, confidence, and success in every goal you chase!\n\nBest Wishes,\n*Team Saksham Bharti*",
    },
  },
  {
    id: "independence_day",
    name: "Independence Day",
    posterType: "occasion",
    occasionTitle: "Happy Independence Day!",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    subject: "Happy Independence Day from Saksham Bharti!",
    roleMessages: {
      Leader:
        "*{salutation}*,\n\nWarmest *Independence Day* greetings from *Saksham Bharti*!\n\nGuided by your leadership, we remain dedicated to building a skilled, empowered, and self-reliant India.\n\nJai Hind!\n*Team Saksham Bharti*",
      Teacher:
        "*{salutation}*,\n\nHappy *Independence Day*!\n\nThrough education and skill training, you are helping shape the future of a strong and self-reliant India.\n\nJai Hind!\n*Team Saksham Bharti*",
      Staff:
        "*{salutation}*,\n\nWishing you and your family a proud and joyful *Independence Day*!\n\nThank you for your dedication to empowering youth every day.\n\nJai Hind!\n*Team Saksham Bharti*",
      Students:
        "*{salutation}*,\n\nHappy *Independence Day*!\n\nLet us pledge to learn new skills, work hard, and contribute to a self-reliant and brighter India!\n\nJai Hind!\n*Team Saksham Bharti*",
    },
  },
  {
    id: "teachers_day",
    name: "Teachers' Day",
    posterType: "occasion",
    occasionTitle: "Happy Teachers' Day!",
    eventDate: "",
    eventTime: "",
    eventVenue: "",
    subject: "Happy Teachers' Day from Saksham Bharti!",
    roleMessages: {
      Leader:
        "*{salutation}*,\n\nWarm greetings on *Teachers' Day*!\n\nYour mentorship and vision continue to guide every trainer and student across *Saksham Bharti*.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Teacher:
        "*{salutation}*,\n\nWishing you a very *Happy Teachers' Day*!\n\nThank you for your patience, dedication, and constant guidance in transforming students' lives every day.\n\nWith Deep Gratitude,\n*Team Saksham Bharti*",
      Staff:
        "*{salutation}*,\n\nWarm *Teachers' Day* greetings!\n\nThank you for supporting our faculty and students in creating a positive learning environment across all centers.\n\nWarm Regards,\n*Team Saksham Bharti*",
      Students:
        "*{salutation}*,\n\nToday is *Teachers' Day*!\n\nTake a moment to thank your mentors and trainers at *Saksham Bharti* who guide you towards a bright career every day!\n\nBest Wishes,\n*Team Saksham Bharti*",
    },
  },
];

function getRoleKey(role) {
  const r = String(role || "").toLowerCase();
  if (r.includes("student") || r.includes("trainee")) return "Students";
  if (r.includes("teacher") || r.includes("faculty") || r.includes("trainer"))
    return "Teacher";
  if (
    r.includes("leader") ||
    r.includes("director") ||
    r.includes("chairman") ||
    r.includes("head")
  )
    return "Leader";
  return "Staff";
}

function getMessageForRole(templateObj, person) {
  const roleKey = getRoleKey(person?.role);
  return (
    templateObj?.roleMessages?.[roleKey] ||
    templateObj?.roleMessages?.Students ||
    ""
  );
}

function formatTextBelowPoster(raw, person) {
  const year = String(new Date().getFullYear());
  if (!person) {
    return String(raw || "").replace(/\{year\}/gi, year);
  }
  const roleKey = getRoleKey(person.role);
  const isFemale = String(person.gender || "Male").toLowerCase() === "female";
  const honorific = isFemale ? "Mam" : "Sir";

  let salutation = `Respected ${person.name} ${honorific}`;
  if (roleKey === "Students") {
    salutation = `Dear ${person.name}`;
  } else if (roleKey === "Leader") {
    salutation = `Most Respected ${person.name} ${honorific}`;
  }

  return String(raw || "")
    .replace(/\{salutation\}/gi, salutation)
    .replace(/\{name\}/gi, person.name || "Member")
    .replace(/\{year\}/gi, year);
}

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
    [0.07, 0.12], [0.14, 0.07], [0.93, 0.12], [0.86, 0.07],
    [0.06, 0.34], [0.94, 0.34], [0.06, 0.62], [0.94, 0.62],
    [0.08, 0.84], [0.15, 0.90], [0.92, 0.84], [0.85, 0.90],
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

function drawTemplatePoster({
  posterType = "occasion",
  occasionTitle = "",
  eventDate = "",
  eventTime = "",
  eventVenue = "",
  message = "",
  person = null,
}) {
  return new Promise((resolve, reject) => {
    const templatePath =
      posterType === "event" ? "/event.jpeg" : "/occasion.jpeg";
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
      const isEvent = posterType === "event";
      const isBirthday = /birthday|bday/i.test(occasionTitle);
      const isNewYear = /new\s*year|2027/i.test(occasionTitle);

      // 1. Heading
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
          H * 0.238,
          W * 0.48
        );
      }
      ctx.restore();

      const cardLeft = W * 0.11;
      const cardTop = H * 0.295;
      const cardW = W * 0.78;
      const cardH = H * 0.445;
      const safeW = cardW * 0.84;

      // 2. Decorations
      drawConfettiAndSparkles(
        ctx,
        cardLeft,
        cardTop,
        cardW,
        cardH,
        isBirthday,
        isNewYear
      );

      // 3. Salutation
      let cursorY = cardTop + cardH * (isEvent ? 0.17 : 0.15);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const salutation = person?.name
        ? formatTextBelowPoster("{salutation}", person)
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

      // 4. Clean Body Message
      const plainMsg = formatTextBelowPoster(message, person)
        .replace(/^\*?\{salutation\}\*?,?\s*/i, "")
        .replace(/\*/g, "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 5)
        .join(" ");

      const bodySize = Math.round(W * (isEvent ? 0.031 : 0.034));
      ctx.fillStyle = "#0F2B6B";
      ctx.font = `700 ${bodySize}px "Segoe UI", Arial, sans-serif`;

      const msgLines = wrapCanvasText(ctx, plainMsg, safeW);
      const lineStep = bodySize * 1.56;
      msgLines.slice(0, 5).forEach((ln, idx) => {
        ctx.fillText(ln, cx, cursorY + idx * lineStep);
      });

      // 5. Event Date / Time / Venue inside the 3 pre-made pills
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

      // 6. Signature Strip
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

function renderFormattedPreviewNodes(text) {
  const paragraphs = String(text || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs.map((para, pIdx) => {
    const lines = para.split("\n");
    return (
      <p
        key={pIdx}
        style={{
          margin: pIdx === paragraphs.length - 1 ? 0 : "0 0 10px 0",
          lineHeight: 1.5,
        }}
      >
        {lines.map((line, lIdx) => {
          const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
          return (
            <React.Fragment key={lIdx}>
              {parts.map((part, idx) => {
                if (part.startsWith("**") && part.endsWith("**")) {
                  return <strong key={idx}>{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith("*") && part.endsWith("*")) {
                  return <strong key={idx}>{part.slice(1, -1)}</strong>;
                }
                return <span key={idx}>{part}</span>;
              })}
              {lIdx < lines.length - 1 && <br />}
            </React.Fragment>
          );
        })}
      </p>
    );
  });
}

export default function MessageModal({
  isOpen,
  onClose,
  recipients = [],
  groupLabel = "Selected Members",
  initialCampaign = "",
  initialPosterUrl = "",
  onSend,
  onSchedule,
}) {
  const sampleRecipient = recipients[0] || null;

  const [selectedTpl, setSelectedTpl] = useState("new_year");
  const [posterType, setPosterType] = useState("occasion");
  const [campaignName, setCampaignName] = useState(
    initialCampaign || groupLabel || "New Year Outreach"
  );
  const [occasionTitle, setOccasionTitle] = useState(
    QUICK_TEMPLATES[0].occasionTitle
  );
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventVenue, setEventVenue] = useState("");

  const [subject, setSubject] = useState(QUICK_TEMPLATES[0].subject);
  const [message, setMessage] = useState(() =>
    getMessageForRole(QUICK_TEMPLATES[0], sampleRecipient)
  );
  const [isCustomEdited, setIsCustomEdited] = useState(false);

  const [attachPoster, setAttachPoster] = useState(true);
  const [livePosterPreview, setLivePosterPreview] = useState("");
  const [useStudioPoster, setUseStudioPoster] = useState(false);
  const [posterError, setPosterError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState("");

  const [channels, setChannels] = useState({ whatsapp: true, email: true });
  const [mode, setMode] = useState("now");
  const [sendAt, setSendAt] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setCampaignName(initialCampaign || groupLabel || "Outreach Campaign");
    setAttachPoster(true);
    setIsCustomEdited(false);

    if (initialPosterUrl) {
      setLivePosterPreview(initialPosterUrl);
      setUseStudioPoster(true);
      if (initialCampaign) setOccasionTitle(initialCampaign);
      return;
    }

    setUseStudioPoster(false);
    const activeTemplate =
      QUICK_TEMPLATES.find((t) => t.id === selectedTpl) || QUICK_TEMPLATES[0];
    setPosterType(activeTemplate.posterType || "occasion");
    setEventDate(activeTemplate.eventDate || "");
    setEventTime(activeTemplate.eventTime || "");
    setEventVenue(activeTemplate.eventVenue || "");
    setMessage(getMessageForRole(activeTemplate, recipients[0] || null));
  }, [isOpen, initialCampaign, groupLabel, recipients, selectedTpl, initialPosterUrl]);

  useEffect(() => {
    if (!isOpen || !attachPoster || useStudioPoster) return;
    let active = true;

    const timer = setTimeout(() => {
      drawTemplatePoster({
        posterType,
        occasionTitle,
        eventDate,
        eventTime,
        eventVenue,
        message,
        person: sampleRecipient,
      })
        .then((dataUrl) => {
          if (active) {
            setLivePosterPreview(dataUrl);
            setPosterError("");
          }
        })
        .catch((err) => {
          if (active) {
            setPosterError(err.message);
          }
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    isOpen,
    attachPoster,
    useStudioPoster,
    posterType,
    occasionTitle,
    eventDate,
    eventTime,
    eventVenue,
    message,
    sampleRecipient,
  ]);

  if (!isOpen) return null;

  const handleTemplateChange = (tplId) => {
    setSelectedTpl(tplId);
    setUseStudioPoster(false);
    setIsCustomEdited(false);
    const found = QUICK_TEMPLATES.find((t) => t.id === tplId);
    if (found) {
      setPosterType(found.posterType || "occasion");
      setOccasionTitle(found.occasionTitle);
      setEventDate(found.eventDate || "");
      setEventTime(found.eventTime || "");
      setEventVenue(found.eventVenue || "");
      setSubject(found.subject);
      setMessage(getMessageForRole(found, sampleRecipient));
      if (!initialCampaign) {
        setCampaignName(found.name);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!channels.whatsapp && !channels.email) {
      alert("Please select at least one delivery channel (WhatsApp or Email).");
      return;
    }

    if (mode === "schedule" && !sendAt) {
      alert("Please select a valid date and time for scheduling.");
      return;
    }

    setIsGenerating(true);
    setGenProgress("");
    try {
      const activeTemplate =
        QUICK_TEMPLATES.find((t) => t.id === selectedTpl) || QUICK_TEMPLATES[0];

      const roleMessages = !isCustomEdited ? activeTemplate.roleMessages : {};

      let enrichedRecipients = recipients;
      let sharedPoster = "";

      if (attachPoster) {
        if (useStudioPoster && initialPosterUrl) {
          sharedPoster = initialPosterUrl;
          enrichedRecipients = recipients.map((person) => ({
            ...person,
            posterImage: initialPosterUrl,
          }));
        } else {
          enrichedRecipients = [];
          for (let i = 0; i < recipients.length; i++) {
            const person = recipients[i];
            if (recipients.length > 1) {
              setGenProgress(`(${i + 1}/${recipients.length})`);
            }

            const personMsg = !isCustomEdited
              ? getMessageForRole(activeTemplate, person)
              : message;

            const personalPoster = await drawTemplatePoster({
              posterType,
              occasionTitle,
              eventDate,
              eventTime,
              eventVenue,
              message: personMsg,
              person,
            });

            enrichedRecipients.push({ ...person, posterImage: personalPoster });

            if ((i + 1) % 8 === 0) {
              await new Promise((r) => setTimeout(r, 0));
            }
          }
          sharedPoster =
            enrichedRecipients[0]?.posterImage || livePosterPreview;
        }
      }

      const payload = {
        recipients: enrichedRecipients,
        message,
        roleMessages,
        subject,
        channels,
        posterImage: sharedPoster,
        campaignName,
      };

      if (mode === "schedule") {
        onSchedule({ ...payload, sendAt });
      } else {
        onSend(payload);
      }
    } catch (err) {
      alert(`Could not generate poster: ${err.message}`);
    } finally {
      setIsGenerating(false);
      setGenProgress("");
    }
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.73rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    color: "#0b1f44",
    marginBottom: "0.24rem",
  };

  return (
    <div className="modal-overlay">
      <div
        style={{
          background: "#ffffff",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "1060px",
          maxHeight: "93vh",
          overflowY: "auto",
          border: "1px solid #cbd5e1",
          boxShadow: "0 20px 45px rgba(11, 31, 68, 0.32)",
        }}
      >
        <div
          style={{
            background: "#0b1f44",
            color: "#ffffff",
            padding: "0.95rem 1.35rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "1.06rem" }}>
              Message Composer & Poster Preview
            </h3>
            <span style={{ fontSize: "0.78rem", color: "#bfdbfe" }}>
              Recipient / Group: {groupLabel} ({recipients.length} member
              {recipients.length === 1 ? "" : "s"})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#ffffff",
              fontSize: "1.4rem",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "1.2rem",
            display: "grid",
            gridTemplateColumns: attachPoster ? "1fr 0.9fr" : "1fr",
            gap: "1.2rem",
          }}
        >
          <div>
            <div style={{ marginBottom: "0.75rem" }}>
              <label style={labelStyle}>Select Occasion Template</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.38rem" }}>
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleTemplateChange(tpl.id)}
                    style={{
                      padding: "0.36rem 0.72rem",
                      borderRadius: "999px",
                      border:
                        !useStudioPoster && selectedTpl === tpl.id
                          ? "1.5px solid #1d4ed8"
                          : "1px solid #cbd5e1",
                      background:
                        !useStudioPoster && selectedTpl === tpl.id
                          ? "#1d4ed8"
                          : "#f8fafc",
                      color:
                        !useStudioPoster && selectedTpl === tpl.id
                          ? "#ffffff"
                          : "#0b1f44",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row" style={{ marginBottom: "0.7rem" }}>
              <div>
                <label style={labelStyle}>Poster Template</label>
                <select
                  value={posterType}
                  onChange={(e) => {
                    setUseStudioPoster(false);
                    setPosterType(e.target.value);
                  }}
                >
                  <option value="occasion">Normal Occasion (occasion.jpeg)</option>
                  <option value="event">NGO Event & Info (event.jpeg)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Email Subject Line</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: "0.7rem" }}>
              <label style={labelStyle}>Poster Title / Heading</label>
              <input
                type="text"
                value={occasionTitle}
                onChange={(e) => {
                  setUseStudioPoster(false);
                  setOccasionTitle(e.target.value);
                }}
              />
            </div>

            {posterType === "event" && (
              <div className="form-row" style={{ marginBottom: "0.7rem" }}>
                <div>
                  <label style={labelStyle}>Event Date</label>
                  <input
                    type="text"
                    placeholder="e.g., 21 January 2027"
                    value={eventDate}
                    onChange={(e) => {
                      setUseStudioPoster(false);
                      setEventDate(e.target.value);
                    }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Event Time</label>
                  <input
                    type="text"
                    placeholder="e.g., 10:00 AM - 04:00 PM"
                    value={eventTime}
                    onChange={(e) => {
                      setUseStudioPoster(false);
                      setEventTime(e.target.value);
                    }}
                  />
                </div>
              </div>
            )}

            {posterType === "event" && (
              <div style={{ marginBottom: "0.7rem" }}>
                <label style={labelStyle}>Event Venue</label>
                <input
                  type="text"
                  placeholder="e.g., Jamia Millia Islamia Campus, Delhi"
                  value={eventVenue}
                  onChange={(e) => {
                    setUseStudioPoster(false);
                    setEventVenue(e.target.value);
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: "0.75rem" }}>
              <label style={labelStyle}>
                Personalized Message (Use *text* for bold • Tailored per Role)
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setIsCustomEdited(true);
                }}
                required
              />
            </div>

            <div
              style={{
                background: "#eff6ff",
                border: "1px solid #93c5fd",
                borderRadius: "12px",
                padding: "0.58rem 0.8rem",
                marginBottom: "0.8rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <label className="checkbox-label" style={{ color: "#0b1f44" }}>
                <input
                  type="checkbox"
                  checked={attachPoster}
                  onChange={(e) => setAttachPoster(e.target.checked)}
                />
                Auto-Attach Personalized Poster
              </label>
              <span
                style={{
                  fontSize: "0.72rem",
                  color: "#1d4ed8",
                  fontWeight: 700,
                }}
              >
                {useStudioPoster
                  ? "Poster Studio Design"
                  : posterType === "event"
                  ? "event.jpeg"
                  : "occasion.jpeg"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.6rem",
                marginBottom: "0.8rem",
              }}
            >
              <div style={{ display: "flex", gap: "0.9rem" }}>
                <label className="checkbox-label" style={{ color: "#0b1f44" }}>
                  <input
                    type="checkbox"
                    checked={channels.whatsapp}
                    onChange={(e) =>
                      setChannels((prev) => ({
                        ...prev,
                        whatsapp: e.target.checked,
                      }))
                    }
                  />
                  WhatsApp
                </label>
                <label className="checkbox-label" style={{ color: "#0b1f44" }}>
                  <input
                    type="checkbox"
                    checked={channels.email}
                    onChange={(e) =>
                      setChannels((prev) => ({
                        ...prev,
                        email: e.target.checked,
                      }))
                    }
                  />
                  Email
                </label>
              </div>

              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setMode("now")}
                  style={{
                    padding: "0.36rem 0.75rem",
                    borderRadius: "999px",
                    border: "1px solid #93c5fd",
                    background: mode === "now" ? "#1d4ed8" : "#f8fafc",
                    color: mode === "now" ? "#ffffff" : "#0b1f44",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Send Now
                </button>
                <button
                  type="button"
                  onClick={() => setMode("schedule")}
                  style={{
                    padding: "0.36rem 0.75rem",
                    borderRadius: "999px",
                    border: "1px solid #93c5fd",
                    background: mode === "schedule" ? "#1d4ed8" : "#f8fafc",
                    color: mode === "schedule" ? "#ffffff" : "#0b1f44",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Schedule
                </button>
              </div>
            </div>

            {mode === "schedule" && (
              <div style={{ marginBottom: "0.8rem" }}>
                <input
                  type="datetime-local"
                  value={sendAt}
                  onChange={(e) => setSendAt(e.target.value)}
                  required
                />
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "0.6rem",
              }}
            >
              <button type="button" className="btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn-saffron"
                disabled={isGenerating}
              >
                {isGenerating
                  ? `Generating Posters ${genProgress}...`
                  : mode === "schedule"
                  ? `Schedule (${recipients.length})`
                  : `Send Poster + Message (${recipients.length})`}
              </button>
            </div>
          </div>

          {attachPoster && (
            <div
              style={{
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "14px",
                padding: "0.85rem",
              }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "#0b1f44",
                  marginBottom: "0.45rem",
                }}
              >
                Live Greeting Preview (
                {sampleRecipient
                  ? `${sampleRecipient.name} • ${getRoleKey(
                      sampleRecipient.role
                    )}`
                  : "Recipient"}
                )
              </div>

              {posterError ? (
                <div className="auth-error">{posterError}</div>
              ) : (
                livePosterPreview && (
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "10px",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={livePosterPreview}
                      alt="Rendered Saksham Bharti Poster"
                      style={{ width: "100%", display: "block" }}
                    />
                    <div
                      style={{
                        padding: "0.75rem 0.9rem",
                        fontSize: "0.79rem",
                        color: "#0f172a",
                        borderTop: "1px solid #e2e8f0",
                      }}
                    >
                      {renderFormattedPreviewNodes(
                        formatTextBelowPoster(message, sampleRecipient)
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}