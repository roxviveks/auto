const PUBLIC_POSTER_CANDIDATES = [
  "/occasion.jpeg",
  "/occasion.jpg",
  "/poster-template.jpeg",
  "/poster-template.png",
  "/poster.png",
  "/poster-template.jpg",
  "/poster.jpg",
  "/posters/poster-template.png",
  "/posters/poster.png",
];

const PUBLIC_EVENT_POSTER_CANDIDATES = [
  "/event.jpeg",
  "/event.jpg",
  "/event-template.jpeg",
  "/event-template.png",
  "/event-poster.png",
  "/event-template.jpg",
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
    eventPrimary: "#0b2545",
    eventAccent: "#d97706",
    eventBgTop: "#fef3c7",
    eventBgBottom: "#fffbeb",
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
    eventPrimary: "#0f3d3e",
    eventAccent: "#ea580c",
    eventBgTop: "#ffedd5",
    eventBgBottom: "#f0fdfa",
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
    eventPrimary: "#1e1b4b",
    eventAccent: "#be123c",
    eventBgTop: "#ede9fe",
    eventBgBottom: "#fff1f2",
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
    eventPrimary: "#0c4a6e",
    eventAccent: "#f59e0b",
    eventBgTop: "#e0f2fe",
    eventBgBottom: "#fffbeb",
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
    eventPrimary: "#450a0a",
    eventAccent: "#d97706",
    eventBgTop: "#fee2e2",
    eventBgBottom: "#fefce8",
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
let cachedCircularLogo = null;
let circularLogoAttempted = false;

function tryLoadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

async function preloadCircularLogo() {
  if (circularLogoAttempted) return cachedCircularLogo;
  circularLogoAttempted = true;
  for (const path of ["/logo.jpg", "/logo.jpeg", "/logo.png"]) {
    try {
      cachedCircularLogo = await tryLoadImage(path);
      return cachedCircularLogo;
    } catch {
      // Check next candidate
    }
  }
  return null;
}

function resolveTemplateCategory(templateType = "classic", metaText = "") {
  if (templateType === "event") return "event";
  if (templateType === "classic" || templateType === "occasion") return "classic";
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

  const fallbackEntry = { img: null, src: "built-in" };
  imageCache.set(normalizedType, fallbackEntry);
  return fallbackEntry;
}

function drawOrnamentalDivider(ctx, cx, y, halfWidth, primaryColor, accentColor, s) {
  ctx.save();
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 3 * s;

  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx - 18 * s, y);
  ctx.moveTo(cx + 18 * s, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(cx, y - 9 * s);
  ctx.lineTo(cx + 10 * s, y);
  ctx.lineTo(cx, y + 9 * s);
  ctx.lineTo(cx - 10 * s, y);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx - 26 * s, y, 3.5 * s, 0, Math.PI * 2);
  ctx.arc(cx + 26 * s, y, 3.5 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSakshamBhartiLogo(ctx, cx, cy, radius) {
  ctx.save();

  const ringGrad = ctx.createLinearGradient(
    cx - radius,
    cy - radius,
    cx + radius,
    cy + radius
  );
  ringGrad.addColorStop(0, "#f97316");
  ringGrad.addColorStop(0.5, "#facc15");
  ringGrad.addColorStop(1, "#1d4ed8");

  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  const innerR = radius * 0.9;

  if (cachedCircularLogo) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    ctx.drawImage(
      cachedCircularLogo,
      cx - innerR,
      cy - innerR,
      innerR * 2,
      innerR * 2
    );
  } else {
    ctx.fillStyle = "#061e42";
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.86, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(radius * 0.52)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText("SB", cx, cy + radius * 0.14);
  }

  ctx.restore();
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

function renderEventPosterLayout(
  img,
  {
    occasionTitle = "Aajeevika Mahotsav!",
    rightTitleTop = "Mega",
    rightTitleBottom = "Job Fair",
    rightBadgeValue = String(new Date().getFullYear()),
    ribbonLine1 = "Connecting Youth...",
    ribbonLine2 = "With Top Employers",
    gradientThemeId = "ocean_amber",
    message = "",
    eventDate = "",
    eventTime = "",
    eventVenue = "",
    person = null,
  }
) {
  const theme = GRADIENT_THEMES[gradientThemeId] || GRADIENT_THEMES.ocean_amber;
  const canvas = document.createElement("canvas");
  const W = img?.naturalWidth || 1024;
  const H = img?.naturalHeight || 1536;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);

  const s = W / 1024;
  const yearStr = String(new Date().getFullYear());

  if (img) {
    ctx.drawImage(img, 0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = theme.eventAccent;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, theme.eventBgTop);
    bgGrad.addColorStop(0.5, "#ffffff");
    bgGrad.addColorStop(1, theme.eventBgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = theme.eventPrimary;
    ctx.lineWidth = 14 * s;
    ctx.strokeRect(24 * s, 24 * s, W - 48 * s, H - 48 * s);

    ctx.fillStyle = theme.eventPrimary;
    ctx.beginPath();
    ctx.roundRect(44 * s, 44 * s, W - 88 * s, 185 * s, 20 * s);
    ctx.fill();

    drawSakshamBhartiLogo(ctx, 138 * s, 136 * s, 66 * s);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(48 * s)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText("SAKSHAM BHARTI", 228 * s, 106 * s);

    ctx.fillStyle = "#fde047";
    ctx.font = `700 ${Math.round(24 * s)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(
      "Skill Development Training Center • Empowering Youth",
      228 * s,
      152 * s
    );

    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 ${Math.round(19 * s)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText("Learn • Skill • Grow • Self-Reliant India", 228 * s, 188 * s);

    ctx.fillStyle = theme.eventPrimary;
    ctx.beginPath();
    ctx.roundRect(44 * s, H - 175 * s, W - 88 * s, 130 * s, 18 * s);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = `italic 700 ${Math.round(22 * s)}px Georgia, serif`;
    ctx.fillText("Our Four Delhi Training Centers", W / 2, H - 135 * s);

    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(22 * s)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(
      "Vikas Nagar (VNC)  •  Raghubir Nagar (RNC)  •  Dwarka (SPK)  •  Nangloi (NC)",
      W / 2,
      H - 85 * s,
      W - 130 * s
    );
  }

  const areaLeft = img ? W * 0.455 : W * 0.08;
  const areaRight = img ? W * 0.965 : W * 0.92;
  const areaCenterX = (areaLeft + areaRight) / 2;
  const maxContentW = areaRight - areaLeft;

  const cardTop = img ? H * 0.175 : H * 0.17;
  const cardHeight = img ? H * 0.485 : H * 0.68;

  if (img) {
    drawSakshamBhartiLogo(ctx, areaRight - 44 * s, cardTop + 44 * s, 35 * s);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const topLabel = `${String(rightTitleTop || "SPECIAL").replace(
    /\{year\}/gi,
    yearStr
  )} ${String(rightTitleBottom || "EVENT").replace(
    /\{year\}/gi,
    yearStr
  )} • ${String(rightBadgeValue || yearStr).replace(/\{year\}/gi, yearStr)}`
    .trim()
    .toUpperCase();

  const pillW = Math.min(maxContentW * (img ? 0.78 : 0.74), 470 * s);
  const pillH = 46 * s;
  const pillX = img ? areaCenterX - 28 * s - pillW / 2 : areaCenterX - pillW / 2;
  const pillY = cardTop + 22 * s;

  ctx.fillStyle = theme.eventPrimary;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 23 * s);
  ctx.fill();

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = `800 ${Math.round(20 * s)}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText(topLabel, pillX + pillW / 2, pillY + pillH / 2, pillW * 0.92);

  const resolvedTitle = String(occasionTitle || "Aajeevika Mahotsav!").replace(
    /\{year\}/gi,
    yearStr
  );
  const titleSize = Math.round((img ? 54 : 66) * s);
  ctx.font = `italic 900 ${titleSize}px Georgia, "Palatino Linotype", "Times New Roman", serif`;

  const titleLines = wrapLines(ctx, resolvedTitle, maxContentW * 0.94, 2);
  let cursorY = pillY + pillH + 52 * s;

  titleLines.forEach((line) => {
    ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
    ctx.fillText(line, areaCenterX + 2.5 * s, cursorY + 3 * s, maxContentW * 0.94);

    const titleGrad = ctx.createLinearGradient(
      areaCenterX - 180 * s,
      cursorY - 25 * s,
      areaCenterX + 180 * s,
      cursorY + 25 * s
    );
    titleGrad.addColorStop(0, theme.accentRed);
    titleGrad.addColorStop(0.5, "#dc2626");
    titleGrad.addColorStop(1, theme.eventPrimary);

    ctx.fillStyle = titleGrad;
    ctx.fillText(line, areaCenterX, cursorY, maxContentW * 0.94);
    cursorY += (img ? 56 : 70) * s;
  });

  drawOrnamentalDivider(
    ctx,
    areaCenterX,
    cursorY - 12 * s,
    Math.min(maxContentW * 0.36, 175 * s),
    theme.eventAccent,
    theme.eventPrimary,
    s
  );
  cursorY += 22 * s;

  const salutationText = buildEventSalutation(person);
  const salFontSize = Math.round((img ? 30 : 35) * s);
  ctx.font = `italic 800 ${salFontSize}px Georgia, "Palatino Linotype", serif`;

  ctx.fillStyle = theme.eventPrimary;
  ctx.fillText(salutationText, areaCenterX, cursorY, maxContentW * 0.94);
  cursorY += 44 * s;

  const paragraphs = formatBodyParagraphs(message, person, 2);
  const bodyFontSize = Math.round((img ? 25 : 30) * s);
  ctx.font = `600 ${bodyFontSize}px Georgia, "Segoe UI", serif`;

  const maxBodyBottom = cardTop + cardHeight - 175 * s;
  paragraphs.forEach((para) => {
    const lines = wrapLines(ctx, para, maxContentW * 0.92, 3);
    lines.forEach((line) => {
      if (cursorY < maxBodyBottom) {
        ctx.fillStyle = "#0f172a";
        ctx.fillText(line, areaCenterX, cursorY, maxContentW * 0.94);
        cursorY += bodyFontSize * 1.38;
      }
    });
    cursorY += 12 * s;
  });

  const cleanDate = String(eventDate || "").trim();
  const cleanTime = String(eventTime || "").trim();
  const cleanVenue = String(eventVenue || "").trim();

  const metaLines = [];
  if (cleanDate && cleanTime) {
    metaLines.push(`Date: ${cleanDate}   |   Time: ${cleanTime}`);
  } else if (cleanDate) {
    metaLines.push(`Date: ${cleanDate}`);
  } else if (cleanTime) {
    metaLines.push(`Time: ${cleanTime}`);
  }
  if (cleanVenue) {
    metaLines.push(`Venue: ${cleanVenue}`);
  }

  if (metaLines.length > 0) {
    const metaW = maxContentW * 0.92;
    const metaH = metaLines.length === 2 ? 88 * s : 52 * s;
    const metaY = Math.min(cursorY + 6 * s, cardTop + cardHeight - metaH - 68 * s);

    ctx.fillStyle = theme.eventPrimary;
    ctx.font = `700 ${Math.round((img ? 21 : 24) * s)}px "Segoe UI", Arial, sans-serif`;
    if (metaLines.length === 2) {
      ctx.fillText(metaLines[0], areaCenterX, metaY + 28 * s, metaW * 0.92);
      ctx.fillText(metaLines[1], areaCenterX, metaY + 60 * s, metaW * 0.92);
    } else {
      ctx.fillText(metaLines[0], areaCenterX, metaY + metaH / 2, metaW * 0.92);
    }
    cursorY = metaY + metaH + 12 * s;
  }

  const subTag = `${String(ribbonLine1 || "").replace(
    /\{year\}/gi,
    yearStr
  )} ${String(ribbonLine2 || "").replace(/\{year\}/gi, yearStr)}`.trim();

  if (subTag) {
    const stripW = maxContentW * 0.92;
    const stripH = 46 * s;
    const stripY = cardTop + cardHeight - stripH - 16 * s;

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.roundRect(areaCenterX - stripW / 2, stripY, stripW, stripH, 12 * s);
    ctx.fill();

    ctx.fillStyle = "#061e42";
    ctx.font = `italic 800 ${Math.round(21 * s)}px Georgia, serif`;
    ctx.fillText(subTag, areaCenterX, stripY + stripH / 2, stripW * 0.92);
  }

  return canvas.toDataURL("image/jpeg", 0.92);
}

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
  eventTime = "",
  eventVenue = "",
  person = null,
} = {}) {
  const effectiveType = resolveTemplateCategory(
    templateType,
    `${occasionTitle} ${rightTitleTop} ${rightTitleBottom}`
  );
  const [{ img }] = await Promise.all([
    loadDefaultPublicPoster(effectiveType),
    preloadCircularLogo(),
  ]);

  if (effectiveType === "event") {
    return renderEventPosterLayout(img, {
      occasionTitle,
      rightTitleTop,
      rightTitleBottom,
      rightBadgeValue,
      ribbonLine1,
      ribbonLine2,
      gradientThemeId,
      message,
      eventDate,
      eventTime,
      eventVenue,
      person,
    });
  }

  const theme = GRADIENT_THEMES[gradientThemeId] || GRADIENT_THEMES.sunset_indigo;

  const canvas = document.createElement("canvas");
  const W = img?.naturalWidth || 1536;
  const H = img?.naturalHeight || 1024;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);

  if (img) {
    ctx.drawImage(img, 0, 0, W, H);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#061e42";
    ctx.fillRect(0, H * 0.76, W, H * 0.24);
  }

  const grad = ctx.createLinearGradient(0, 0, W, H * 0.78);
  grad.addColorStop(0, theme.topColor);
  grad.addColorStop(0.52, theme.midColor);
  grad.addColorStop(1, theme.bottomColor);

  ctx.save();
  ctx.globalCompositeOperation = img ? "multiply" : "source-over";
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H * 0.78);
  ctx.restore();

  const s = W / 1536;
  const yearStr = String(new Date().getFullYear());

  if (!img) {
    drawSakshamBhartiLogo(ctx, W * 0.1, H * 0.125, 76 * s);
  }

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

  // 2. LEFT ZONE: TRANSPARENT BACKGROUND (NO WHITE BOX)
  const leftCenterX = W * 0.22;
  const leftMaxW = W * 0.39;

  const leadGreeting = person
    ? buildPosterSalutation(person)
    : "Wishing you and your family a very";

  ctx.fillStyle = theme.darkInk;
  ctx.font = `italic 800 ${Math.round(35 * s)}px Georgia, "Palatino Linotype", "Times New Roman", serif`;
  ctx.fillText(leadGreeting, leftCenterX, H * 0.282, leftMaxW * 0.96);

  const resolvedOccasion = String(occasionTitle || "Happy New Year!").replace(
    /\{year\}/gi,
    yearStr
  );
  const occasionFontSize = Math.round(66 * s);
  ctx.font = `italic 900 ${occasionFontSize}px Georgia, "Palatino Linotype", "Times New Roman", serif`;

  ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
  ctx.fillText(resolvedOccasion, leftCenterX + 3 * s, H * 0.35 + 3 * s, leftMaxW * 0.96);

  const occasionGrad = ctx.createLinearGradient(
    leftCenterX - 200 * s,
    H * 0.32,
    leftCenterX + 200 * s,
    H * 0.38
  );
  occasionGrad.addColorStop(0, theme.accentRed);
  occasionGrad.addColorStop(0.5, "#dc2626");
  occasionGrad.addColorStop(1, theme.darkInk);

  ctx.fillStyle = occasionGrad;
  ctx.fillText(resolvedOccasion, leftCenterX, H * 0.35, leftMaxW * 0.96);

  drawOrnamentalDivider(
    ctx,
    leftCenterX,
    H * 0.402,
    210 * s,
    "#eab308",
    theme.darkInk,
    s
  );

  const paragraphs = formatBodyParagraphs(message, person, 2);
  let bodyY = H * 0.452;
  const bodyFontSize = Math.round(28 * s);
  ctx.fillStyle = theme.bodyInk;
  ctx.font = `600 ${bodyFontSize}px Georgia, "Segoe UI", serif`;

  paragraphs.forEach((para) => {
    const lines = wrapLines(ctx, para, leftMaxW * 0.94, 3);
    lines.forEach((line) => {
      ctx.fillText(line, leftCenterX, bodyY, leftMaxW * 0.95);
      bodyY += bodyFontSize * 1.32;
    });
    bodyY += bodyFontSize * 0.38;
  });

  const cleanDate = String(eventDate || "").trim();
  const cleanTime = String(eventTime || "").trim();
  const cleanVenue = String(eventVenue || "").trim();
  const classicMeta = [
    cleanDate ? `Date: ${cleanDate}` : "",
    cleanTime ? `Time: ${cleanTime}` : "",
    cleanVenue ? `Venue: ${cleanVenue}` : "",
  ]
    .filter(Boolean)
    .join(" • ");

  if (classicMeta) {
    ctx.fillStyle = theme.darkInk;
    ctx.font = `800 ${Math.round(21 * s)}px "Segoe UI", Arial, sans-serif`;
    ctx.fillText(
      classicMeta,
      leftCenterX,
      Math.min(bodyY + 4 * s, H * 0.635),
      leftMaxW * 0.94
    );
  }

  // Signature Brush Ribbon
  ctx.save();
  ctx.translate(W * 0.205, H * 0.708);
  ctx.rotate((-2.5 * Math.PI) / 180);

  const brushW = W * 0.33;
  const brushH = H * 0.098;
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
  ctx.font = `italic 700 ${Math.round(24 * s)}px Georgia, serif`;
  ctx.fillText("With Warm Wishes,", 0, -17 * s);

  ctx.font = `italic 900 ${Math.round(32 * s)}px Georgia, serif`;
  ctx.fillText("Team Saksham Bharti", 0, 19 * s);
  ctx.restore();

  // 3. RIGHT ZONE
  const rightCenterX = W * 0.83;
  const rightMaxW = W * 0.255;

  ctx.fillStyle = theme.darkInk;
  ctx.font = `italic 800 ${Math.round(52 * s)}px Georgia, "Times New Roman", serif`;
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
  const goldFontSize = Math.round(102 * s);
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

  const ribW = W * 0.26;
  const ribH = H * 0.092;
  ctx.fillStyle = theme.ribbonBg;
  ctx.beginPath();
  ctx.roundRect(-ribW / 2, -ribH / 2, ribW, ribH, 12 * s);
  ctx.fill();

  ctx.strokeStyle = theme.ribbonBorder;
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 700 ${Math.round(23 * s)}px Georgia, serif`;
  ctx.fillText(
    String(ribbonLine1 || "New Year... New Goals...").replace(/\{year\}/gi, yearStr),
    0,
    -15 * s,
    ribW * 0.92
  );
  ctx.fillText(
    String(ribbonLine2 || "A Stronger Tomorrow").replace(/\{year\}/gi, yearStr),
    0,
    16 * s,
    ribW * 0.92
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

    if (!img) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(
        boxX - boxMaxW * 0.62,
        boxY - 26 * s,
        boxMaxW * 1.24,
        52 * s,
        10 * s
      );
      ctx.fill();
    }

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
  ctx.moveTo(W * 0.76, H * 0.955);
  ctx.lineTo(W * 0.94, H * 0.955);
  ctx.stroke();

  return canvas.toDataURL("image/jpeg", 0.9);
}