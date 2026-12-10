import React, { useState, useEffect } from "react";
import {
  renderPersonalizedPosterBase64,
  GRADIENT_THEMES,
  OCCASION_GRADIENT_MAP,
} from "../utils/posterGenerator";

const QUICK_TEMPLATES = [
  {
    id: "new_year",
    name: "New Year Greetings",
    occasionTitle: "Happy New Year!",
    rightTitleTop: "Happy",
    rightTitleBottom: "New Year",
    rightBadgeValue: "2027",
    ribbonLine1: "New Year... New Goals...",
    ribbonLine2: "A Stronger Tomorrow",
    gradientThemeId: "sunset_indigo",
    subject: "Happy New Year 2027 from Saksham Bharti!",
    roleMessages: {
      Leader:
        "🙏 *{salutation}*,\n\nWarmest greetings to you and your family for a very *Happy New Year 2027*! ✨🎊\n\nUnder your visionary guidance, *Saksham Bharti* continues to empower youth and create meaningful opportunities across our communities. 🌟\n\nWishing you good health, peace, and continued success in the year ahead.\n\nWarm Regards,\n*Team Saksham Bharti* 🇮🇳",
      Teacher:
        "🙏 *{salutation}*,\n\nWarmest wishes to you and your family for a joyful and prosperous *Happy New Year 2027*! 🎉✨\n\nThank you for your dedication, mentorship, and passion for shaping bright futures at *Saksham Bharti Skill Development Training Center*. 📚🌟\n\nMay the new year bring you good health, happiness, and fulfillment.\n\nWarm Regards,\n*Team Saksham Bharti* 🤝",
      Staff:
        "🙏 *{salutation}*,\n\nWishing you and your family a very *Happy New Year 2027*! 🎊✨\n\nThank you for your commitment and hard work in keeping our training centers running smoothly every single day. 💼🌟\n\nMay this year bring new milestones, happiness, and prosperity to you.\n\nWarm Regards,\n*Team Saksham Bharti* 🙌",
      Students:
        "👋 *{salutation}*,\n\nWishing you and your family a very *Happy New Year 2027*! 🎉🚀\n\nMay this new year bring fresh learning opportunities, strong career growth, and great success in your life! 💡✨\n\nLet us continue our journey together towards a skilled and brighter future.\n\nBest Wishes,\n*Team Saksham Bharti* 🎓",
    },
  },
  {
    id: "job_fair",
    name: "Aajeevika Mahotsav (Job Fair)",
    occasionTitle: "Aajeevika Mahotsav!",
    rightTitleTop: "Mega",
    rightTitleBottom: "Job Fair",
    rightBadgeValue: "2027",
    ribbonLine1: "Connecting Youth...",
    ribbonLine2: "With Top Employers",
    gradientThemeId: "ocean_amber",
    subject: "Invitation: Swami Vivekananda Aajeevika Mahotsav - Saksham Bharti",
    roleMessages: {
      Leader:
        "🙏 *{salutation}*,\n\nWe cordially invite you to grace the *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* organized by *Saksham Bharti*. 🌟\n\nYour presence and encouragement inspire both our recruiting partners and aspiring youth.\n\nWe look forward to welcoming you at the venue.\n\nWarm Regards,\n*Team Saksham Bharti* 🇮🇳",
      Teacher:
        "🙏 *{salutation}*,\n\nWe are excited to invite you to the *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* by *Saksham Bharti*. 📋✨\n\nKindly guide your students to carry *2-3 copies of their updated resume* and required documents for direct employer interviews. 💼\n\nThank you for your continuous support in preparing our youth!\n\nWarm Regards,\n*Team Saksham Bharti* 🤝",
      Staff:
        "🙏 *{salutation}*,\n\nPlease note the schedule for the upcoming *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* organized by *Saksham Bharti*. 📢✨\n\nYour coordination at the registration and employer desks will be key to making this placement drive a grand success. 💼\n\nWarm Regards,\n*Team Saksham Bharti* 🙌",
      Students:
        "👋 *{salutation}*,\n\nBig career opportunity! You are invited to the *Swami Vivekananda Aajeevika Mahotsav — Mega Job Fair* organized by *Saksham Bharti*! 🎯🚀\n\nPlease bring *2-3 copies of your updated resume*, ID proof, and academic certificates for direct interviews with top companies. 📄💼\n\nDress formally and arrive on time — your future starts here! ✨\n\nBest Wishes,\n*Team Saksham Bharti* 🎓",
    },
  },
  {
    id: "birthday",
    name: "Birthday Wishes",
    occasionTitle: "Happy Birthday!",
    rightTitleTop: "Warm",
    rightTitleBottom: "Birthday",
    rightBadgeValue: "Wishes",
    ribbonLine1: "Health, Happiness...",
    ribbonLine2: "& Bright Success",
    gradientThemeId: "royal_magenta",
    subject: "Warm Birthday Wishes from Saksham Bharti!",
    roleMessages: {
      Leader:
        "🙏 *{salutation}*,\n\nWarmest birthday wishes from the entire *Saksham Bharti* family! 🎂💐\n\nMay you be blessed with good health, joy, and continued strength to inspire countless lives. 🌟\n\nWarm Regards,\n*Team Saksham Bharti* ✨",
      Teacher:
        "🙏 *{salutation}*,\n\nWishing you a very *Happy Birthday*! 🎂🎉\n\nThank you for being an inspiring mentor to our students. May this year bring you wonderful health, happiness, and success! 📚💐\n\nWarm Regards,\n*Team Saksham Bharti* ✨",
      Staff:
        "🙏 *{salutation}*,\n\nWarmest wishes for a very *Happy Birthday*! 🎂🎈\n\nMay your year ahead be filled with good health, happiness, and prosperity. Thank you for being a valued part of *Saksham Bharti*! 🌟\n\nWarm Regards,\n*Team Saksham Bharti* ✨",
      Students:
        "👋 *{salutation}*,\n\nWishing you a super *Happy Birthday*! 🎂🎉🥳\n\nMay this year bring you great learning, confidence, and success in every goal you chase! 🚀✨\n\nBest Wishes,\n*Team Saksham Bharti* 🎓",
    },
  },
  {
    id: "independence_day",
    name: "Independence Day",
    occasionTitle: "Independence Day!",
    rightTitleTop: "Happy",
    rightTitleBottom: "Freedom",
    rightBadgeValue: "15 Aug",
    ribbonLine1: "Skilled Youth...",
    ribbonLine2: "Self-Reliant India",
    gradientThemeId: "saffron_emerald",
    subject: "Happy Independence Day from Saksham Bharti!",
    roleMessages: {
      Leader:
        "🙏 *{salutation}*,\n\nWarmest *Independence Day* greetings from *Saksham Bharti*! 🇮🇳✨\n\nGuided by your leadership, we remain dedicated to building a skilled, empowered, and self-reliant India.\n\nJai Hind!\n*Team Saksham Bharti* 🙏",
      Teacher:
        "🙏 *{salutation}*,\n\nHappy *Independence Day*! 🇮🇳✨\n\nThrough education and skill training, you are helping shape the future of a strong and self-reliant India. 📚🌟\n\nJai Hind!\n*Team Saksham Bharti* 🤝",
      Staff:
        "🙏 *{salutation}*,\n\nWishing you and your family a proud and joyful *Independence Day*! 🇮🇳✨\n\nThank you for your dedication to empowering youth every day.\n\nJai Hind!\n*Team Saksham Bharti* 🙌",
      Students:
        "👋 *{salutation}*,\n\nHappy *Independence Day*! 🇮🇳🎉\n\nLet us pledge to learn new skills, work hard, and contribute to a self-reliant and brighter India! 🚀✨\n\nJai Hind!\n*Team Saksham Bharti* 🎓",
    },
  },
  {
    id: "teachers_day",
    name: "Teachers' Day",
    occasionTitle: "Happy Teachers' Day!",
    rightTitleTop: "Grateful",
    rightTitleBottom: "Mentors",
    rightBadgeValue: "5 Sep",
    ribbonLine1: "Guiding Minds...",
    ribbonLine2: "Shaping Futures",
    gradientThemeId: "festive_crimson",
    subject: "Happy Teachers' Day from Saksham Bharti!",
    roleMessages: {
      Leader:
        "🙏 *{salutation}*,\n\nWarm greetings on *Teachers' Day*! 🌸✨\n\nYour mentorship and vision continue to guide every trainer and student across *Saksham Bharti*.\n\nWarm Regards,\n*Team Saksham Bharti* 🙏",
      Teacher:
        "🙏 *{salutation}*,\n\nWishing you a very *Happy Teachers' Day*! 📚💐✨\n\nThank you for your patience, dedication, and constant guidance in transforming students' lives every day. 🌟\n\nWith Deep Gratitude,\n*Team Saksham Bharti* 🤝",
      Staff:
        "🙏 *{salutation}*,\n\nWarm *Teachers' Day* greetings! 🌸✨\n\nThank you for supporting our faculty and students in creating a positive learning environment across all centers.\n\nWarm Regards,\n*Team Saksham Bharti* 🙌",
      Students:
        "👋 *{salutation}*,\n\nToday is *Teachers' Day*! 📚🌸\n\nTake a moment to thank your mentors and trainers at *Saksham Bharti* who guide you towards a bright career every day! ✨🎓\n\nBest Wishes,\n*Team Saksham Bharti* 🚀",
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
  onSend,
  onSchedule,
}) {
  const sampleRecipient = recipients[0] || null;

  const [selectedTpl, setSelectedTpl] = useState("new_year");
  const [campaignName, setCampaignName] = useState(
    initialCampaign || groupLabel || "New Year Outreach"
  );
  const [occasionTitle, setOccasionTitle] = useState(
    QUICK_TEMPLATES[0].occasionTitle
  );
  const [rightTitleTop, setRightTitleTop] = useState(
    QUICK_TEMPLATES[0].rightTitleTop
  );
  const [rightTitleBottom, setRightTitleBottom] = useState(
    QUICK_TEMPLATES[0].rightTitleBottom
  );
  const [rightBadgeValue, setRightBadgeValue] = useState(
    QUICK_TEMPLATES[0].rightBadgeValue
  );
  const [ribbonLine1, setRibbonLine1] = useState(QUICK_TEMPLATES[0].ribbonLine1);
  const [ribbonLine2, setRibbonLine2] = useState(QUICK_TEMPLATES[0].ribbonLine2);
  const [gradientThemeId, setGradientThemeId] = useState(
    QUICK_TEMPLATES[0].gradientThemeId
  );

  const [subject, setSubject] = useState(QUICK_TEMPLATES[0].subject);
  const [message, setMessage] = useState(() =>
    getMessageForRole(QUICK_TEMPLATES[0], sampleRecipient)
  );
  const [isCustomEdited, setIsCustomEdited] = useState(false);

  const [attachPoster, setAttachPoster] = useState(true);
  const [livePosterPreview, setLivePosterPreview] = useState("");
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

    const activeTemplate =
      QUICK_TEMPLATES.find((t) => t.id === selectedTpl) || QUICK_TEMPLATES[0];
    setMessage(getMessageForRole(activeTemplate, recipients[0] || null));

    const matchedKey = Object.keys(OCCASION_GRADIENT_MAP).find((k) =>
      String(initialCampaign || "").toLowerCase().includes(k.replace("_", " "))
    );
    if (matchedKey) {
      setGradientThemeId(OCCASION_GRADIENT_MAP[matchedKey]);
    }
  }, [isOpen, initialCampaign, groupLabel, recipients, selectedTpl]);

  // 250ms Debounced Live Preview for zero typing lag
  useEffect(() => {
    if (!isOpen || !attachPoster) return;
    let active = true;

    const timer = setTimeout(() => {
      renderPersonalizedPosterBase64({
        occasionTitle,
        rightTitleTop,
        rightTitleBottom,
        rightBadgeValue,
        ribbonLine1,
        ribbonLine2,
        gradientThemeId,
        message,
        person: sampleRecipient,
        isPreview: true,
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
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    isOpen,
    attachPoster,
    occasionTitle,
    rightTitleTop,
    rightTitleBottom,
    rightBadgeValue,
    ribbonLine1,
    ribbonLine2,
    gradientThemeId,
    message,
    sampleRecipient,
  ]);

  if (!isOpen) return null;

  const handleTemplateChange = (tplId) => {
    setSelectedTpl(tplId);
    setIsCustomEdited(false);
    const found = QUICK_TEMPLATES.find((t) => t.id === tplId);
    if (found) {
      setOccasionTitle(found.occasionTitle);
      setRightTitleTop(found.rightTitleTop);
      setRightTitleBottom(found.rightTitleBottom);
      setRightBadgeValue(found.rightBadgeValue);
      setRibbonLine1(found.ribbonLine1);
      setRibbonLine2(found.ribbonLine2);
      setGradientThemeId(found.gradientThemeId);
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
      alert("Please select at least one delivery channel (WhatsApp or Gmail).");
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
        enrichedRecipients = [];
        for (let i = 0; i < recipients.length; i++) {
          const person = recipients[i];
          if (recipients.length > 1) {
            setGenProgress(`(${i + 1}/${recipients.length})`);
          }

          const personMsg = !isCustomEdited
            ? getMessageForRole(activeTemplate, person)
            : message;

          const personalPoster = await renderPersonalizedPosterBase64({
            occasionTitle,
            rightTitleTop,
            rightTitleBottom,
            rightBadgeValue,
            ribbonLine1,
            ribbonLine2,
            gradientThemeId,
            message: personMsg,
            person,
            isPreview: false,
          });

          enrichedRecipients.push({ ...person, posterImage: personalPoster });

          if ((i + 1) % 8 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        sharedPoster = enrichedRecipients[0]?.posterImage || livePosterPreview;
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

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.62)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "14px",
          width: "100%",
          maxWidth: "1060px",
          maxHeight: "93vh",
          overflowY: "auto",
          border: "1px solid #cbd5e1",
          boxShadow: "0 20px 45px rgba(15, 23, 42, 0.28)",
        }}
      >
        <div
          style={{
            background: "#0b2545",
            color: "#ffffff",
            padding: "0.9rem 1.3rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "1.05rem" }}>
              Compose Poster & Message Outreach
            </h3>
            <span style={{ fontSize: "0.78rem", color: "#93c5fd" }}>
              Recipients: {groupLabel} ({recipients.length} member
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
              fontSize: "1.35rem",
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "1.15rem",
            display: "grid",
            gridTemplateColumns: attachPoster ? "1fr 1.05fr" : "1fr",
            gap: "1.15rem",
          }}
        >
          <div>
            <div style={{ marginBottom: "0.75rem" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#0b2545",
                  marginBottom: "0.3rem",
                }}
              >
                Occasion Preset (Auto-Applies Gradient & Role-Based Messages)
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.38rem" }}>
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleTemplateChange(tpl.id)}
                    style={{
                      padding: "0.35rem 0.65rem",
                      borderRadius: "7px",
                      border:
                        selectedTpl === tpl.id
                          ? "1.5px solid #2563eb"
                          : "1px solid #cbd5e1",
                      background: selectedTpl === tpl.id ? "#eff6ff" : "#f8fafc",
                      color: selectedTpl === tpl.id ? "#1d4ed8" : "#334155",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.6rem",
                marginBottom: "0.7rem",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  Poster Gradient Color
                </label>
                <select
                  value={gradientThemeId}
                  onChange={(e) => setGradientThemeId(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.44rem 0.6rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                    marginTop: "0.16rem",
                    color: "#0b2545",
                  }}
                >
                  {Object.values(GRADIENT_THEMES).map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  Right Gold Highlight
                </label>
                <input
                  type="text"
                  value={rightBadgeValue}
                  onChange={(e) => setRightBadgeValue(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.44rem 0.6rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                    marginTop: "0.16rem",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.6rem",
                marginBottom: "0.7rem",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  Poster Occasion Title
                </label>
                <input
                  type="text"
                  value={occasionTitle}
                  onChange={(e) => setOccasionTitle(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.44rem 0.6rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                    marginTop: "0.16rem",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  Gmail Subject Line
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.44rem 0.6rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                    marginTop: "0.16rem",
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: "0.75rem" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  color: "#334155",
                }}
              >
                Message Body (Use *text* for bold • Tailored per Role with Emojis)
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setIsCustomEdited(true);
                }}
                required
                style={{
                  width: "100%",
                  padding: "0.52rem 0.62rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  marginTop: "0.18rem",
                  fontFamily: "inherit",
                  fontSize: "0.83rem",
                }}
              />
            </div>

            <div
              style={{
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "8px",
                padding: "0.55rem 0.75rem",
                marginBottom: "0.8rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <label
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "#0b2545",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={attachPoster}
                  onChange={(e) => setAttachPoster(e.target.checked)}
                />{" "}
                Auto-Attach Personalized Poster
              </label>
              <span style={{ fontSize: "0.72rem", color: "#1d4ed8", fontWeight: 600 }}>
                Role-tailored + Emojis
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
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0b2545" }}>
                  <input
                    type="checkbox"
                    checked={channels.whatsapp}
                    onChange={(e) =>
                      setChannels((prev) => ({ ...prev, whatsapp: e.target.checked }))
                    }
                  />{" "}
                  WhatsApp
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "#0b2545" }}>
                  <input
                    type="checkbox"
                    checked={channels.email}
                    onChange={(e) =>
                      setChannels((prev) => ({ ...prev, email: e.target.checked }))
                    }
                  />{" "}
                  Gmail
                </label>
              </div>

              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setMode("now")}
                  style={{
                    padding: "0.34rem 0.65rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    background: mode === "now" ? "#0b2545" : "#f8fafc",
                    color: mode === "now" ? "#ffffff" : "#334155",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Send Now
                </button>
                <button
                  type="button"
                  onClick={() => setMode("schedule")}
                  style={{
                    padding: "0.34rem 0.65rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    background: mode === "schedule" ? "#0b2545" : "#f8fafc",
                    color: mode === "schedule" ? "#ffffff" : "#334155",
                    fontSize: "0.75rem",
                    fontWeight: 600,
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
                  style={{
                    padding: "0.44rem 0.6rem",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                  }}
                />
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
              <button type="button" className="btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-saffron" disabled={isGenerating}>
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
                background: "#f8fafc",
                border: "1px solid #cbd5e1",
                borderRadius: "10px",
                padding: "0.8rem",
              }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "#0b2545",
                  marginBottom: "0.45rem",
                }}
              >
                Live Delivery Preview (
                {sampleRecipient
                  ? `${sampleRecipient.name} • ${getRoleKey(sampleRecipient.role)}`
                  : "Recipient"}
                )
              </div>

              {posterError ? (
                <div
                  style={{
                    padding: "1rem",
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: "8px",
                    color: "#b91c1c",
                    fontSize: "0.8rem",
                  }}
                >
                  {posterError}
                </div>
              ) : (
                livePosterPreview && (
                  <div
                    style={{
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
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