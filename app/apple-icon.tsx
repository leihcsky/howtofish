import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#1f8a7a",
          borderRadius: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="140" height="140" viewBox="0 0 32 32">
          <path fill="#f4eee3" d="M4 16 11.5 8.2v15.6Z" />
          <ellipse cx="19.4" cy="16" rx="9.4" ry="7" fill="#f4eee3" />
          <path fill="#e2b13a" d="M15.2 9.4h6.6L18.6 4.8Z" />
          <circle cx="24.8" cy="14.1" r="1.9" fill="#163033" />
          <circle cx="25.4" cy="13.5" r="0.55" fill="#eef6f2" />
        </svg>
      </div>
    ),
    size,
  );
}
