const PUBLIC_POSTER_CANDIDATES = [
  "/poster-template.png",
  "/poster.png",
  "/poster-template.jpg",
  "/poster-template.jpeg",
  "/poster.jpg",
  "/posters/poster-template.png",
  "/posters/poster.png",
];

const PUBLIC_EVENT_POSTER_CANDIDATES = [
  "/event-template.png",
  "/event-poster.png",
  "/event-template.jpg",
  "/event-template.jpeg",
  "/event-poster.jpg",
  "/posters/event-template.png",
  "/posters/event-poster.png",
];

const CENTER_PIN_SLOTS = [
  { xPct: 20.1, yPct: 87.3, maxWPct: 11.2, line1: "Vikas Nagar", line2: "(VNC)" },
  { xPct: 42.4, yPct: 87.3, maxWPct: 13.5, line1: "Raghubir Nagar", line2: "(RNC)" },
  { xPct: 65.7, yPct: 87.3, maxWPct: 9.6, line1: "Dwarka", line2: "(SPK)" },
  { xPct: 85.5, yPct: 87.3, maxWPct: 9.6, line1: "Nangloi", line2: "(NC)" },
];

export const GRADIENT_THEMES = {
  sunset_indigo: {
    id: "sunset_indigo",
    label: "Indigo & Golden Sunset",
    topColor: "rgba(59, 66, 158, 0.42)",
    midColor: "rgba(245, 158, 11, 0.24)",
    bottomColor: "rgba(251, 146, 60, 0.34)",
    darkInk: "#061e42",
    accentRed: "#b91c1c",
    bodyInk: "#0f172a",
    brushStart: "rgba(254, 240, 138, 0.3)",
    brushMid: "rgba(250, 204, 21, 0.94)",
    brushEnd: "rgba(234, 179, 8, 0.94)",
    ribbonBg: "#062356",
    ribbonBorder: "#facc15",
  },
  saffron_emerald: {
    id: "saffron_emerald",
    label: "Saffron & Emerald Glow",
    topColor: "rgba(234, 88, 12, 0.34)",
    midColor: "rgba(254, 243, 199, 0.22)",
    bottomColor: "rgba(13, 148, 136, 0.34)",
    darkInk: "#0f2942",
    accentRed: "#9f1239",
    bodyInk: "#111827",
    brushStart: "rgba(254, 215, 170, 0.3)",
    brushMid: "rgba(251, 191, 36, 0.95)",
    brushEnd: "rgba(245, 158, 11, 0.95)",
    ribbonBg: "#0f3d3e",
    ribbonBorder: "#fde047",
  },
  royal_magenta: {
    id: "royal_magenta",
    label: "Royal Violet & Rose Gold",
    topColor: "rgba(79, 70, 229, 0.38)",
    midColor: "rgba(244, 114, 182, 0.22)",
    bottomColor: "rgba(251, 191, 36, 0.32)",
    darkInk: "#1e1b4b",
    accentRed: "#be123c",
    bodyInk: "#1e293b",
    brushStart: "rgba(253, 230, 138, 0.3)",
    brushMid: "rgba(250, 204, 21, 0.94)",
    brushEnd: "rgba(217, 119, 6, 0.94)",
    ribbonBg: "#1e1b4b",
    ribbonBorder: "#facc15",
  },
  ocean_amber: {
    id: "ocean_amber",
    label: "Deep Blue & Warm Amber",
    topColor: "rgba(3, 105, 161, 0.36)",
    midColor: "rgba(186, 230, 253, 0.22)",
    bottomColor: "rgba(245, 158, 11, 0.32)",
    darkInk: "#061e42",
    accentRed: "#b91c1c",
    bodyInk: "#0f172a",
    brushStart: "rgba(254, 240, 138, 0.3)",
    brushMid: "rgba(250, 204, 21, 0.94)",
    brushEnd: "rgba(234, 179, 8, 0.94)",
    ribbonBg: "#0c4a6e",
    ribbonBorder: "#facc15",
  },
  festive_crimson: {
    id: "festive_crimson",
    label: "Festive Maroon & Gold",
    topColor: "rgba(153, 27, 27, 0.32)",
    midColor: "rgba(254, 249, 195, 0.24)",
    bottomColor: "rgba(217, 119, 6, 0.35)",
    darkInk: "#27090e",
    accentRed: "#991b1b",
    bodyInk: "#1f2937",
    brushStart: "rgba(254, 240, 138, 0.3)",
    brushMid: "rgba(250, 204, 21, 0.95)",
    brushEnd: "rgba(202, 138, 4, 0.95)",
    ribbonBg: "#450a0a",
    ribbonBorder: "#fde047",
  },
};

export const OCCASION_GRADIENT_MAP = {
  new_year: "sunset_indigo",
  job_fair: "ocean_amber",
  birthday: "royal_magenta",
  independence_day: "saffron_emerald",
  teachers_day: "festive_crimson",
  general: "sunset_indigo",
};

const imageCache = new Map();

function tryLoadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function resolveTemplateCategory(templateType = "classic", metaText = "") {
  if (templateType === "event") return "event";
  if (/aajeevika|ajivika|mahotsav|job\s*fair|rozgar|event|occasion/i.test(metaText)) {
    return "event";
  }
  return "classic";
}

export async function loadDefaultPublicPoster(templateType = "classic") {
  const normalizedType = resolveTemplateCategory(templateType);
  if (imageCache.has(normalizedType)) {
    return imageCache.get(normalizedType);
  }

  const candidates =
    normalizedType === "event"
      ? PUBLIC_EVENT_POSTER_CANDIDATES
      : PUBLIC_POSTER_CANDIDATES;

  for (const candidate of candidates) {
    try {
      const img = await tryLoadImage(candidate);
      const entry = { img, src: candidate };
      imageCache.set(normalizedType, entry);
      return entry;
    } catch {
      // Check next candidate filename in public folder
    }
  }

  throw new Error(
    normalizedType === "event"
      ? "Event poster image not found in auto/public/. Please save it as event-template.png."
      : "Blank poster image not found in auto/public/. Please save it as poster-template.png."
  );
}

export function buildPosterSalutation(person) {
  if (!person) return "Wishing you and your family a very";
  const name = String(person.name || "Member").trim();
  const role = String(person.role || "").toLowerCase();
  const isFemale = String(person.gender || "Male").toLowerCase() === "female";
  const honorific = isFemale ? "Mam" : "Sir";

  if (role.includes("student") || role.includes("trainee")) {
    return `Dear ${name}, wishing you a very`;
  }
  if (
    role.includes("leader") ||
    role.includes("director") ||
    role.includes("chairman") ||
    role.includes("head")
  ) {
    return `Most Respected ${name} ${honorific},`;
  }
  return `Respected ${name} ${honorific},`;
}

function buildEventSalutation(person) {
  if (!person) return "Cordial Invitation to All Students & Members,";
  const name = String(person.name || "Member").trim();
  const role = String(person.role || "").toLowerCase();
  const isFemale = String(person.gender || "Male").toLowerCase() === "female";
  const honorific = isFemale ? "Mam" : "Sir";

  if (role.includes("student") || role.includes("trainee")) {
    return `Dear ${name},`;
  }
  if (
    role.includes("leader") ||
    role.includes("director") ||
    role.includes("chairman") ||
    role.includes("head")
  ) {
    return `Most Respected ${name} ${honorific},`;
  }
  return `Respected ${name} ${honorific},`;
}

function wrapLines(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || "").split(" ");
  const lines = [];
  let currentLine = "";

  for (let i = 0; i < words.length; i++) {
    const testLine = currentLine ? `${currentLine} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length >= maxLines) break;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  return lines;
}

function formatBodyParagraphs(rawMessage, person, maxParas = 2) {
  const year = String(new Date().getFullYear());
  const cleaned = String(rawMessage || "")
    .replace(/^\*?\{salutation\}\*?,?\s*/i, "")
    .replace(/\{salutation\}/gi, "")
    .replace(/\{name\}/gi, person?.name || "Member")
    .replace(/\{year\}/gi, year)
    .replace(/\*/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(
      /(Warm Regards|Best Wishes|With Deep Gratitude|Jai Hind),[\s\S]*$/i,
      ""
    )
    .trim();

  const paragraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs.slice(0, maxParas);
}

// =========================================================
// RENDERER FOR NEW 4-CENTRES EVENT / NGO OCCASION TEMPLATE
// =========================================================
function renderEventPosterLayout(
  img,
  {
    occasionTitle = "Aajeevika Mahotsav!",
    rightTitleTop = "Mega",
    rightTitleBottom = "Job Fair",
    rightBadgeValue = String(new Date().getFullYear()),
    ribbonLine1 = "Connecting Youth...",
    ribbonLine2 = "With Top Employers",
    message = "",
    eventDate = "",
    eventVenue = "",
    person = null,
  }
) {
  const canvas = document.createElement("canvas");
  const W = img.naturalWidth || 1024;
  const H = img.naturalHeight || 1536;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);

  const s = W / 1024;
  const yearStr = String(new Date().getFullYear());

  // Safe right-hand cream canvas area: X from 47.5% to 95.5%, Y from 19% to 65%
  const areaLeft = W * 0.475;
  const areaRight = W * 0.955;
  const areaCenterX = (areaLeft + areaRight) / 2;
  const maxContentW = areaRight - areaLeft;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // 1. Top Badge Pill (e.g. "MEGA JOB FAIR • 2026")
  const topLabel = `${String(rightTitleTop || "SPECIAL").replace(
    /\{year\}/gi,
    yearStr
  )} ${String(rightTitleBottom || "EVENT").replace(
    /\{year\}/gi,
    yearStr
  )} • ${String(rightBadgeValue || yearStr).replace(/\{year\}/gi, yearStr)}`
    .trim()
    .toUpperCase();

  const pillW = Math.min(maxContentW * 0.92, 430 * s);
  const pillH = 44 * s;
  ctx.fillStyle = "#0b2545";
  ctx.beginPath();
  ctx.roundRect(areaCenterX - pillW / 2, H * 0.195, pillW, pillH, 22 * s);
  ctx.fill();

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = `800 ${Math.round(21 * s)}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText(topLabel, areaCenterX, H * 0.195 + pillH / 2, pillW * 0.9);

  // 2. Main Event Title (2-line wrap support)
  const resolvedTitle = String(occasionTitle || "Aajeevika Mahotsav!").replace(
    /\{year\}/gi,
    yearStr
  );
  ctx.fillStyle = "#b91c1c";
  ctx.font = `900 ${Math.round(48 * s)}px Georgia, "Times New Roman", serif`;
  const titleLines = wrapLines(ctx, resolvedTitle, maxContentW * 0.96, 2);
  let cursorY = H * 0.258;
  titleLines.forEach((line) => {
    ctx.fillText(line, areaCenterX, cursorY, maxContentW * 0.96);
    cursorY += 54 * s;
  });

  // Decorative Gold Divider
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(areaCenterX - 150 * s, cursorY - 12 * s);
  ctx.lineTo(areaCenterX + 150 * s, cursorY - 12 * s);
  ctx.stroke();
  cursorY += 16 * s;

  // 3. Personalized Salutation
  ctx.fillStyle = "#0b2545";
  ctx.font = `italic 700 ${Math.round(25 * s)}px Georgia, serif`;
  ctx.fillText(
    buildEventSalutation(person),
    areaCenterX,
    cursorY,
    maxContentW * 0.95
  );
  cursorY += 38 * s;

  // 4. Event Description Paragraphs
  const paragraphs = formatBodyParagraphs(message, person, 2);
  const bodyFontSize = Math.round(22 * s);
  ctx.fillStyle = "#1e293b";
  ctx.font = `600 ${bodyFontSize}px "Segoe UI", Arial, sans-serif`;

  paragraphs.forEach((para) => {
    const lines = wrapLines(ctx, para, maxContentW * 0.94, 3);
    lines.forEach((line) => {
      if (cursorY < H * 0.51) {
        ctx.fillText(line, areaCenterX, cursorY, maxContentW * 0.95);
        cursorY += bodyFontSize * 1.35;
      }
    });
    cursorY += 10 * s;
  });

  // 5. Event Date & Venue Highlight Card (if provided)
  const cleanDate = String(eventDate || "").trim();
  const cleanVenue = String(eventVenue || "").trim();
  if (cleanDate || cleanVenue) {
    const cardW = maxContentW * 0.94;
    const cardH = cleanDate && cleanVenue ? 88 * s : 54 * s;
    const cardY = Math.min(cursorY + 4 * s, H * 0.515);

    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    ctx.roundRect(areaCenterX - cardW / 2, cardY, cardW, cardH, 14 * s);
    ctx.fill();

    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    ctx.fillStyle = "#0b2545";
    ctx.font = `700 ${Math.round(20 * s)}px "Segoe UI", Arial, sans-serif`;
    if (cleanDate && cleanVenue) {
      ctx.fillText(
        `Date: ${cleanDate}`,
        areaCenterX,
        cardY + 28 * s,
        cardW * 0.92
      );
      ctx.fillText(
        `Venue: ${cleanVenue}`,
        areaCenterX,
        cardY + 62 * s,
        cardW * 0.92
      );
    } else {
      ctx.fillText(
        cleanDate ? `Date: ${cleanDate}` : `Venue: ${cleanVenue}`,
        areaCenterX,
        cardY + cardH / 2,
        cardW * 0.92
      );
    }
    cursorY = cardY + cardH + 14 * s;
  }

  // 6. Bottom Tagline Strip inside Cream Zone
  const subTag = `${String(ribbonLine1 || "").replace(
    /\{year\}/gi,
    yearStr
  )} ${String(ribbonLine2 || "").replace(/\{year\}/gi, yearStr)}`.trim();

  if (subTag) {
    const stripW = maxContentW * 0.92;
    const stripH = 44 * s;
    const stripY = Math.min(Math.max(cursorY + 4 * s, H * 0.585), H * 0.615);

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.roundRect(areaCenterX - stripW / 2, stripY, stripW, stripH, 12 * s);
    ctx.fill();

    ctx.fillStyle = "#061e42";
    ctx.font = `italic 800 ${Math.round(20 * s)}px Georgia, serif`;
    ctx.fillText(subTag, areaCenterX, stripY + stripH / 2, stripW * 0.92);
  }

  return canvas.toDataURL("image/jpeg", 0.9);
}

// =========================================================
// MAIN EXPORTED POSTER GENERATOR (CLASSIC + EVENT TEMPLATES)
// =========================================================
export async function renderPersonalizedPosterBase64({
  templateType = "classic",
  occasionTitle = "Happy New Year!",
  rightTitleTop = "Happy",
  rightTitleBottom = "New Year",
  rightBadgeValue = String(new Date().getFullYear()),
  ribbonLine1 = "New Year... New Goals...",
  ribbonLine2 = "A Stronger Tomorrow",
  gradientThemeId = "sunset_indigo",
  message = "",
  eventDate = "",
  eventVenue = "",
  person = null,
} = {}) {
  const effectiveType = resolveTemplateCategory(
    templateType,
    `${occasionTitle} ${rightTitleTop} ${rightTitleBottom}`
  );
  const { img } = await loadDefaultPublicPoster(effectiveType);

  if (effectiveType === "event") {
    return renderEventPosterLayout(img, {
      occasionTitle,
      rightTitleTop,
      rightTitleBottom,
      rightBadgeValue,
      ribbonLine1,
      ribbonLine2,
      message,
      eventDate,
      eventVenue,
      person,
    });
  }

  const theme = GRADIENT_THEMES[gradientThemeId] || GRADIENT_THEMES.sunset_indigo;

  const canvas = document.createElement("canvas");
  const W = img.naturalWidth || 1536;
  const H = img.naturalHeight || 1024;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);

  const grad = ctx.createLinearGradient(0, 0, W, H * 0.78);
  grad.addColorStop(0, theme.topColor);
  grad.addColorStop(0.52, theme.midColor);
  grad.addColorStop(1, theme.bottomColor);

  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H * 0.78);
  ctx.restore();

  const s = W / 1536;
  const yearStr = String(new Date().getFullYear());

  // 1. TOP ORGANIZATION HEADER
  const headerCenterX = W * 0.49;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.strokeStyle = theme.darkInk;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(W * 0.195, H * 0.032);
  ctx.lineTo(W * 0.195, H * 0.22);
  ctx.stroke();

  ctx.fillStyle = theme.darkInk;
  ctx.font = `900 ${Math.round(68 * s)}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText("Saksham Bharti", headerCenterX, H * 0.068);

  ctx.fillStyle = theme.darkInk;
  ctx.font = `700 ${Math.round(40 * s)}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText("Skill Development Training Center", headerCenterX, H * 0.132);

  const pillW = W * 0.56;
  const pillH = H * 0.048;
  ctx.fillStyle = theme.darkInk;
  ctx.beginPath();
  ctx.roundRect(
    headerCenterX - pillW / 2,
    H * 0.192 - pillH / 2,
    pillW,
    pillH,
    24 * s
  );
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${Math.round(22 * s)}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText(
    "Empowering Youth  •  Creating Opportunities  •  Building Futures",
    headerCenterX,
    H * 0.193
  );

  ctx.save();
  ctx.translate(W * 0.855, H * 0.058);
  ctx.rotate((-5 * Math.PI) / 180);
  ctx.fillStyle = theme.darkInk;
  ctx.font = `italic 700 ${Math.round(28 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText("Learn • Skill • Grow", 0, 0, W * 0.23);

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(-115 * s, 17 * s);
  ctx.quadraticCurveTo(0, 8 * s, 115 * s, 17 * s);
  ctx.stroke();
  ctx.restore();

  // 2. LEFT ZONE: GREETING, ACCENT TITLE, BODY & BRUSH RIBBON
  const leftCenterX = W * 0.215;
  const leftMaxW = W * 0.365;

  const leadGreeting = person
    ? buildPosterSalutation(person)
    : "Wishing you and your family a very";

  ctx.fillStyle = theme.darkInk;
  ctx.font = `italic 700 ${Math.round(29 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(leadGreeting, leftCenterX, H * 0.285, leftMaxW);

  const resolvedOccasion = String(occasionTitle || "Happy New Year!").replace(
    /\{year\}/gi,
    yearStr
  );
  ctx.fillStyle = theme.accentRed;
  ctx.font = `italic 900 ${Math.round(58 * s)}px Georgia, "Times New Roman", serif`;
  ctx.shadowColor = "rgba(255, 255, 255, 0.95)";
  ctx.shadowBlur = 8 * s;
  ctx.fillText(resolvedOccasion, leftCenterX, H * 0.352, leftMaxW);
  ctx.shadowBlur = 0;

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(leftCenterX - 215 * s, H * 0.405);
  ctx.quadraticCurveTo(leftCenterX, H * 0.382, leftCenterX + 215 * s, H * 0.402);
  ctx.stroke();

  const paragraphs = formatBodyParagraphs(message, person, 2);
  let bodyY = H * 0.48;
  const bodyFontSize = Math.round(24 * s);
  ctx.fillStyle = theme.bodyInk;
  ctx.font = `600 ${bodyFontSize}px "Segoe UI", Arial, sans-serif`;

  paragraphs.forEach((para) => {
    const lines = wrapLines(ctx, para, leftMaxW, 3);
    lines.forEach((line) => {
      ctx.fillText(line, leftCenterX, bodyY);
      bodyY += bodyFontSize * 1.32;
    });
    bodyY += bodyFontSize * 0.55;
  });

  ctx.save();
  ctx.translate(W * 0.19, H * 0.705);
  ctx.rotate((-3 * Math.PI) / 180);

  const brushW = W * 0.31;
  const brushH = H * 0.095;
  const brushGrad = ctx.createLinearGradient(-brushW / 2, 0, brushW / 2, 0);
  brushGrad.addColorStop(0, theme.brushStart);
  brushGrad.addColorStop(0.15, theme.brushMid);
  brushGrad.addColorStop(0.85, theme.brushEnd);
  brushGrad.addColorStop(1, theme.brushStart);

  ctx.fillStyle = brushGrad;
  ctx.beginPath();
  ctx.roundRect(-brushW / 2, -brushH / 2, brushW, brushH, 18 * s);
  ctx.fill();

  ctx.fillStyle = theme.darkInk;
  ctx.font = `italic 600 ${Math.round(22 * s)}px Georgia, serif`;
  ctx.fillText("With Best Wishes,", 0, -16 * s);

  ctx.font = `italic 800 ${Math.round(29 * s)}px Georgia, serif`;
  ctx.fillText("Team Saksham Bharti", 0, 18 * s);
  ctx.restore();

  // 3. RIGHT ZONE: OCCASION STACK, 3D GOLD HIGHLIGHT & RIBBON
  const rightCenterX = W * 0.83;
  const rightMaxW = W * 0.255;

  ctx.fillStyle = theme.darkInk;
  ctx.font = `italic 800 ${Math.round(50 * s)}px Georgia, "Times New Roman", serif`;
  ctx.fillText(
    String(rightTitleTop || "Happy").replace(/\{year\}/gi, yearStr),
    rightCenterX,
    H * 0.285,
    rightMaxW
  );
  ctx.fillText(
    String(rightTitleBottom || "New Year").replace(/\{year\}/gi, yearStr),
    rightCenterX,
    H * 0.365,
    rightMaxW
  );

  const resolvedBadge = String(rightBadgeValue || yearStr).replace(
    /\{year\}/gi,
    yearStr
  );
  const goldFontSize = Math.round(98 * s);
  ctx.font = `900 ${goldFontSize}px "Segoe UI", Arial, sans-serif`;

  ctx.fillStyle = "#92400e";
  ctx.fillText(resolvedBadge, rightCenterX + 4 * s, H * 0.48 + 5 * s, rightMaxW);

  const goldGrad = ctx.createLinearGradient(0, H * 0.41, 0, H * 0.54);
  goldGrad.addColorStop(0, "#fef08a");
  goldGrad.addColorStop(0.45, "#f59e0b");
  goldGrad.addColorStop(0.75, "#b45309");
  goldGrad.addColorStop(1, "#fde047");

  ctx.fillStyle = goldGrad;
  ctx.fillText(resolvedBadge, rightCenterX, H * 0.48, rightMaxW);

  ctx.strokeStyle = "#fef9c3";
  ctx.lineWidth = 2 * s;
  ctx.strokeText(resolvedBadge, rightCenterX, H * 0.48, rightMaxW);

  ctx.save();
  ctx.translate(rightCenterX, H * 0.625);
  ctx.rotate((-4 * Math.PI) / 180);

  const ribW = W * 0.255;
  const ribH = H * 0.088;
  ctx.fillStyle = theme.ribbonBg;
  ctx.beginPath();
  ctx.roundRect(-ribW / 2, -ribH / 2, ribW, ribH, 12 * s);
  ctx.fill();

  ctx.strokeStyle = theme.ribbonBorder;
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 700 ${Math.round(21 * s)}px Georgia, serif`;
  ctx.fillText(
    String(ribbonLine1 || "New Year... New Goals...").replace(/\{year\}/gi, yearStr),
    0,
    -14 * s,
    ribW * 0.9
  );
  ctx.fillText(
    String(ribbonLine2 || "A Stronger Tomorrow").replace(/\{year\}/gi, yearStr),
    0,
    15 * s,
    ribW * 0.9
  );
  ctx.restore();

  // 4. BOTTOM NAVY BANNER
  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 700 ${Math.round(27 * s)}px Georgia, serif`;
  ctx.fillText("Our Four Training Centers", W * 0.5, H * 0.798);

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(W * 0.06, H * 0.798);
  ctx.lineTo(W * 0.34, H * 0.798);
  ctx.moveTo(W * 0.66, H * 0.798);
  ctx.lineTo(W * 0.94, H * 0.798);
  ctx.stroke();

  CENTER_PIN_SLOTS.forEach((slot) => {
    const boxX = (W * slot.xPct) / 100;
    const boxY = (H * slot.yPct) / 100;
    const boxMaxW = (W * slot.maxWPct) / 100;
    const pinSize = Math.round(22 * s);

    ctx.fillStyle = "#061e42";
    ctx.font = `800 ${pinSize}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(slot.line1, boxX, boxY - pinSize * 0.58, boxMaxW);
    ctx.fillText(slot.line2, boxX, boxY + pinSize * 0.62, boxMaxW);
  });

  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 700 ${Math.round(27 * s)}px Georgia, serif`;
  ctx.fillText(
    "Together, let's build a skilled and self-reliant India.",
    W * 0.5,
    H * 0.955
  );

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(W * 0.06, H * 0.955);
  ctx.lineTo(W * 0.24, H * 0.955);
  ctx.lineTo(W * 0.94, H * 0.955);
  ctx.stroke();

  return canvas.toDataURL("image/jpeg", 0.88);
}