import { useState } from "react";
import * as XLSX from "xlsx";

const CENTERS = [
  "Vikas Nagar (VNC)",
  "Raghubir Nagar (RNC)",
  "Dwarka (SPK)",
  "Nangloi (NC)",
];

const ROLES = ["Students", "Teacher", "Staff", "Leader"];

export function formatSalutation(member) {
  const name = (member?.name || "").trim();
  const isFemale = String(member?.gender || "Male").toLowerCase() === "female";
  const honorific = isFemale ? "Mam" : "Sir";

  if (member?.role === "Students") {
    return `Dear ${name}`;
  }
  if (member?.role === "Leader") {
    return `Most Respected ${name} ${honorific}`;
  }
  return `Respected ${name} ${honorific}`;
}

function normalizeRole(rawRole) {
  const val = String(rawRole || "").trim().toLowerCase();
  if (!val) return "Students";
  if (val.includes("teach") || val.includes("faculty") || val.includes("trainer"))
    return "Teacher";
  if (
    val.includes("lead") ||
    val.includes("ceo") ||
    val.includes("head") ||
    val.includes("director")
  )
    return "Leader";
  if (val.includes("staff") || val.includes("coord") || val.includes("admin"))
    return "Staff";
  return "Students";
}

function normalizeCenter(rawCenter) {
  const val = String(rawCenter || "").trim().toLowerCase();
  if (!val) return "Vikas Nagar (VNC)";
  if (val.includes("raghubir") || val.includes("rnc"))
    return "Raghubir Nagar (RNC)";
  if (val.includes("dwarka") || val.includes("spk")) return "Dwarka (SPK)";
  if (val.includes("nangloi") || val === "nc" || val.includes("(nc)"))
    return "Nangloi (NC)";
  return "Vikas Nagar (VNC)";
}

function normalizeGender(rawGender) {
  const val = String(rawGender || "").trim().toLowerCase();
  if (val === "f" || val === "female" || val === "girl" || val === "woman")
    return "Female";
  return "Male";
}

function normalizeExcelDob(rawDob) {
  if (!rawDob) return "";
  if (typeof rawDob === "number") {
    const parsed = XLSX.SSF.parse_date_code(rawDob);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      const mm = String(parsed.m).padStart(2, "0");
      const dd = String(parsed.d).padStart(2, "0");
      return `${parsed.y}-${mm}-${dd}`;
    }
  }
  const str = String(rawDob).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const dmy = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }
  return str;
}

function extractField(rowObj, aliases) {
  const keys = Object.keys(rowObj);
  for (const alias of aliases) {
    const foundKey = keys.find(
      (k) => k.trim().toLowerCase().replace(/[^a-z0-9]/g, "") === alias
    );
    if (foundKey && rowObj[foundKey] !== undefined && rowObj[foundKey] !== "") {
      return rowObj[foundKey];
    }
  }
  return "";
}

export default function ContactForm({ onAddContact, onBulkImport }) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Male");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Students");
  const [center, setCenter] = useState("Vikas Nagar (VNC)");
  const [courseOrDept, setCourseOrDept] = useState("");
  const [dob, setDob] = useState("");
  const [importStatus, setImportStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (!name.trim() || digits.length !== 10) return;

    onAddContact({
      name: name.trim(),
      gender,
      phone: digits,
      email: email.trim(),
      role,
      center,
      courseOrDept: courseOrDept.trim(),
      dob,
    });

    setName("");
    setPhone("");
    setEmail("");
    setCourseOrDept("");
    setDob("");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImportStatus("Reading file...");
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        const imported = [];

        jsonRows.forEach((row) => {
          const rawName = extractField(row, [
            "name",
            "fullname",
            "studentname",
            "membername",
            "candidatename",
          ]);
          const rawPhone = extractField(row, [
            "phone",
            "phonenumber",
            "mobile",
            "mobileno",
            "mobilenumber",
            "contact",
            "contactno",
            "whatsapp",
            "whatsappnumber",
          ]);

          const cleanName = String(rawName || "").trim();
          const cleanPhone = String(rawPhone || "").replace(/\D/g, "").slice(-10);

          if (!cleanName || cleanPhone.length !== 10) return;

          const rawEmail = extractField(row, [
            "email",
            "emailid",
            "emailaddress",
            "mail",
          ]);
          const rawGender = extractField(row, ["gender", "sex"]);
          const rawRole = extractField(row, [
            "role",
            "category",
            "designation",
            "type",
          ]);
          const rawCenter = extractField(row, [
            "center",
            "centre",
            "branch",
            "location",
          ]);
          const rawDept = extractField(row, [
            "course",
            "department",
            "courseordepartment",
            "courseordept",
            "dept",
            "trade",
          ]);
          const rawDob = extractField(row, [
            "dob",
            "dateofbirth",
            "birthdate",
            "birthday",
          ]);

          imported.push({
            name: cleanName,
            gender: normalizeGender(rawGender),
            phone: cleanPhone,
            email: String(rawEmail || "").trim(),
            role: normalizeRole(rawRole),
            center: normalizeCenter(rawCenter),
            courseOrDept: String(rawDept || "").trim(),
            dob: normalizeExcelDob(rawDob),
          });
        });

        if (imported.length === 0) {
          const rawArrays = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: "",
          });
          rawArrays.forEach((cols) => {
            if (!Array.isArray(cols) || cols.length < 2) return;
            const colName = String(cols[0] || "").trim();
            const colPhone = String(cols[1] || "").replace(/\D/g, "").slice(-10);
            if (!colName || colPhone.length !== 10) return;

            imported.push({
              name: colName,
              gender: normalizeGender(cols[3]),
              phone: colPhone,
              email: String(cols[2] || "").trim(),
              role: normalizeRole(cols[4]),
              center: normalizeCenter(cols[5]),
              courseOrDept: String(cols[6] || "").trim(),
              dob: normalizeExcelDob(cols[7]),
            });
          });
        }

        if (imported.length > 0) {
          setImportStatus(`✅ Imported ${imported.length} members`);
          onBulkImport(imported);
          setTimeout(() => setImportStatus(""), 4000);
        } else {
          setImportStatus("⚠️ No valid 10-digit contacts found in Excel/CSV");
          setTimeout(() => setImportStatus(""), 5000);
        }
      } catch (err) {
        console.error("Excel import error:", err);
        setImportStatus("❌ Invalid Excel/CSV file");
        setTimeout(() => setImportStatus(""), 5000);
      }
    };

    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const samplePreview = formatSalutation({
    name: name.trim() || (gender === "Female" ? "Priya Sharma" : "Vivek Sharma"),
    gender,
    role,
  });

  const labelTextStyle = {
    display: "block",
    fontSize: "0.73rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    color: "#174b2e",
    marginBottom: "0.28rem",
  };

  return (
    <div
      className="card"
      style={{ padding: 0, overflow: "hidden", borderColor: "#bfe0cb" }}
    >
      {/* Forest Green Header */}
      <div
        style={{
          background: "#174b2e",
          padding: "0.9rem 1.2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: "0.98rem",
            fontWeight: 700,
            color: "#ffffff",
          }}
        >
          Add New Contact
        </h3>

        <label
          title="Upload Excel (.xlsx, .xls) or CSV (.csv) with Name & Phone columns"
          style={{
            background: "#eaf5ee",
            color: "#113822",
            padding: "0.34rem 0.78rem",
            borderRadius: "999px",
            fontSize: "0.74rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          IMPORT CSV/EXCEL
          <input
            type="file"
            accept=".xlsx,.xls,.csv,.txt"
            onChange={handleFileUpload}
            hidden
          />
        </label>
      </div>

      {importStatus && (
        <div
          style={{
            background: "#eaf5ee",
            color: "#174b2e",
            padding: "0.48rem 1.2rem",
            fontSize: "0.78rem",
            fontWeight: 700,
            borderBottom: "1px solid #bfe0cb",
          }}
        >
          {importStatus}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          padding: "1.15rem 1.2rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.85rem",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.4fr 1fr",
            gap: "0.7rem",
          }}
        >
          <div>
            <label style={labelTextStyle}>Full Name *</label>
            <input
              type="text"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={labelTextStyle}>Gender *</label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.4rem",
              }}
            >
              {["Male", "Female"].map((option) => {
                const isSelected = gender === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setGender(option)}
                    style={{
                      padding: "0.52rem 0.4rem",
                      borderRadius: "10px",
                      border: isSelected
                        ? "1.5px solid #1e7e48"
                        : "1px solid #c7d9ce",
                      background: isSelected ? "#1e7e48" : "#f9fbf9",
                      color: isSelected ? "#ffffff" : "#174b2e",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label style={labelTextStyle}>Mobile Number *</label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #c7d9ce",
                borderRadius: "12px",
                overflow: "hidden",
                background: "#f9fbf9",
              }}
            >
              <span
                style={{
                  background: "#eaf5ee",
                  color: "#174b2e",
                  padding: "0.58rem 0.6rem",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  borderRight: "1px solid #c7d9ce",
                }}
              >
                +91
              </span>
              <input
                type="tel"
                maxLength="10"
                placeholder="10-digit WhatsApp"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                required
                style={{ border: "none", borderRadius: 0 }}
              />
            </div>
          </div>

          <div>
            <label style={labelTextStyle}>Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label style={labelTextStyle}>Contact Category *</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelTextStyle}>Training Center *</label>
            <select
              value={center}
              onChange={(e) => setCenter(e.target.value)}
            >
              {CENTERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label style={labelTextStyle}>Course / Department</label>
            <input
              type="text"
              placeholder="e.g., IT / Tally / Admin"
              value={courseOrDept}
              onChange={(e) => setCourseOrDept(e.target.value)}
            />
          </div>

          <div>
            <label style={labelTextStyle}>Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>
        </div>

        <div
          style={{
            background: "#fcf9f2",
            border: "1px solid #e6dcc8",
            borderRadius: "10px",
            padding: "0.52rem 0.78rem",
            fontSize: "0.78rem",
            color: "#526b5c",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>Greeting Preview:</span>
          <strong style={{ color: "#174b2e" }}>{samplePreview}</strong>
        </div>

        <button type="submit" className="btn-green full-width">
          SAVE CONTACT
        </button>
      </form>
    </div>
  );
}