import React from "react";
import { SSD_PALETTE } from "../Timeline";

export const BrandMark: React.FC = () => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        fontFamily: "monospace",
        fontSize: 15,
        fontWeight: 700,
        letterSpacing: "0.14em",
        color: SSD_PALETTE.ink,
      }}
    >
      <span
        style={{
          width: 16,
          height: 16,
          border: `1.5px solid ${SSD_PALETTE.ink}`,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11,
          lineHeight: 1,
          color: SSD_PALETTE.accent,
        }}
      >
        +
      </span>
      <span>RICKNZM</span>
    </div>
  );
};
