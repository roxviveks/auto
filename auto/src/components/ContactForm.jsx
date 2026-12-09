import { useState } from "react";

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

export default function ContactForm({ onAddContact, onBulkImport }) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Male");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Students");
  const [center, setCenter] = useState("Vikas Nagar (VNC)");
  const [courseOrDept, setCourseOrDept] = useState("");
  const [dob, setDob] = useState("");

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

  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const lines = event.target.result.split(/\r?\n/).filter(Boolean);
      const imported = [];

      lines.forEach((line, index) => {
        if (index === 0 && line.toLowerCase().includes("name")) return;
        const parts = line.split(",").map((s) => s.trim());
        const [csvName, csvPhone, csvEmail] = parts;

        const cleanPhone = (csvPhone || "").replace(/\D/g, "").slice(-10);
        if (!csvName || cleanPhone.length !== 10) return;

        const fourthCol = (parts[3] || "").toLowerCase();
        const hasGenderCol = fourthCol === "male" || fourthCol === "female";

        const csvGender = hasGenderCol
          ? fourthCol === "female"
            ? "Female"
            : "Male"
          : "Male";
        const csvRole = hasGenderCol ? parts[4] : parts[3];
        const csvCenter = hasGenderCol ? parts[5] : parts[4];
        const csvDept = hasGenderCol ? parts[6] : parts[5];
        const csvDob = hasGenderCol ? parts[7] : parts[6];

        imported.push({
          name: csvName,
          gender: csvGender,
          phone: cleanPhone,
          email: csvEmail || "",
          role: ROLES.includes(csvRole) ? csvRole : "Students",
          center: CENTERS.includes(csvCenter) ? csvCenter : "Vikas Nagar (VNC)",
          courseOrDept: csvDept || "",
          dob: csvDob || "",
        });
      });

      if (imported.length > 0) onBulkImport(imported);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const samplePreview = formatSalutation({
    name: name.trim() || (gender === "Female" ? "Priya Sharma" : "Vivek Sharma"),
    gender,
    role,
  });

  const inputStyle = {
    width: "100%",
    padding: "0.56rem 0.72rem",
    borderRadius: "7px",
    border: "1px solid #cbd5e1",
    fontSize: "0.84rem",
    background: "#ffffff",
    color: "#111827",
    outline: "none",
  };

  const labelTextStyle = {
    display: "block",
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#1e293b",
    marginBottom: "0.28rem",
  };

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "10px",
        border: "1.5px solid #1e2a78",
        boxShadow: "0 4px 14px rgba(30, 42, 120, 0.08)",
        overflow: "hidden",
      }}
    >
      {/* Simple Header */}
      <div
        style={{
          background: "#1e2a78",
          padding: "0.85rem 1.15rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "0.96rem", fontWeight: 700, color: "#ffffff" }}>
          Add Member
        </h3>

        <label
          title="CSV Format: Name,Phone,Email,Gender,Role,Center,Department,DOB"
          style={{
            background: "#ffffff",
            color: "#1e2a78",
            padding: "0.32rem 0.7rem",
            borderRadius: "6px",
            fontSize: "0.74rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Import CSV
          <input type="file" accept=".csv,.txt" onChange={handleCSVUpload} hidden />
        </label>
      </div>

      {/* Simple Clean Form */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: "1.1rem 1.15rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.8rem",
        }}
      >
        {/* Row 1: Full Name & Gender */}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "0.7rem" }}>
          <div>
            <label style={labelTextStyle}>Full Name *</label>
            <input
              type="text"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelTextStyle}>Gender *</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
              {["Male", "Female"].map((option) => {
                const isSelected = gender === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setGender(option)}
                    style={{
                      padding: "0.54rem 0.4rem",
                      borderRadius: "7px",
                      border: isSelected ? "1.5px solid #1e2a78" : "1px solid #cbd5e1",
                      background: isSelected ? "#1e2a78" : "#ffffff",
                      color: isSelected ? "#ffffff" : "#334155",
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

        {/* Row 2: Mobile & Email */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem" }}>
          <div>
            <label style={labelTextStyle}>Mobile Number *</label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  background: "#f8fafc",
                  color: "#334155",
                  padding: "0.56rem 0.55rem",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  borderRight: "1px solid #cbd5e1",
                }}
              >
                +91
              </span>
              <input
                type="tel"
                maxLength="10"
                placeholder="10-digit number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                required
                style={{
                  border: "none",
                  padding: "0.56rem 0.65rem",
                  fontSize: "0.84rem",
                  width: "100%",
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div>
            <label style={labelTextStyle}>Email Address</label>
            <input
              type="email"
              placeholder="name@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Row 3: Role & Training Center */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem" }}>
          <div>
            <label style={labelTextStyle}>Role *</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={inputStyle}
            >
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
              style={inputStyle}
            >
              {CENTERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 4: Course / Department & Date of Birth */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem" }}>
          <div>
            <label style={labelTextStyle}>Course / Department</label>
            <input
              type="text"
              placeholder="e.g., IT / Tally / Admin"
              value={courseOrDept}
              onChange={(e) => setCourseOrDept(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelTextStyle}>Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Simple Salutation Preview (Sir / Mam only, no Ji) */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "7px",
            padding: "0.5rem 0.75rem",
            fontSize: "0.78rem",
            color: "#475569",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>Greeting:</span>
          <strong style={{ color: "#1e2a78" }}>{samplePreview}</strong>
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "0.66rem 1rem",
            borderRadius: "7px",
            border: "none",
            background: "#1e2a78",
            color: "#ffffff",
            fontSize: "0.86rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Save Member
        </button>
      </form>
    </div>
  );
}

















