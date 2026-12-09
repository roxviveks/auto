import { useState } from "react";

export default function SakshamLogo({ size = 48 }) {
  const [idx, setIdx] = useState(0);
  const sources = ["/saksham-logo.png", "/saksham-logo.jpg", "/images.jpg"];

  return (
    <img
      src={sources[idx]}
      alt="Saksham Bharti"
      onError={() => {
        if (idx < sources.length - 1) setIdx((prev) => prev + 1);
      }}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "50%",
        objectFit: "cover",
        display: "block",
      }}
    />
  );
}