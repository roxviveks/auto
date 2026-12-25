import { useState } from "react";

const LOGO_CANDIDATES = ["/logo.jpg", "/logo.jpeg", "/logo.png"];

export default function SakshamLogo({ size = 64 }) {
  const [srcIndex, setSrcIndex] = useState(0);
  const allFailed = srcIndex >= LOGO_CANDIDATES.length;

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "50%",
        background: "#ffffff",
        border: "2px solid #f37b21",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.14)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {!allFailed ? (
        <img
          src={LOGO_CANDIDATES[srcIndex]}
          alt="Saksham Bharti - अक्षम से सक्षम"
          onError={() => setSrcIndex((prev) => prev + 1)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "50%",
            display: "block",
          }}
        />
      ) : (
        <svg
          viewBox="0 0 120 120"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <circle cx="60" cy="60" r="57" fill="#ffffff" stroke="#174b2e" strokeWidth="4" />
          <circle cx="56" cy="33" r="12" fill="#f37b21" />
          <path
            d="M59 84 Q58 55 71 21"
            fill="none"
            stroke="#1e7e48"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M59 58 C43 55 36 48 34 44 C44 44 54 49 59 58 Z"
            fill="#bef264"
            stroke="#1e7e48"
            strokeWidth="2.2"
          />
          <path
            d="M60 62 C75 59 83 52 86 49 C76 49 65 54 60 62 Z"
            fill="#bef264"
            stroke="#1e7e48"
            strokeWidth="2.2"
          />
          <text
            x="60"
            y="101"
            textAnchor="middle"
            fill="#113822"
            fontSize="12.5"
            fontWeight="800"
            fontFamily="Segoe UI, Arial, sans-serif"
          >
            अक्षम से सक्षम
          </text>
        </svg>
      )}
    </div>
  );
}