import { useState } from "react";
import { hexToRgbString } from "./colourFunctions";



export function LogPanel({ habitColor, onConfirm, onCancel }) {
  const [fulfillment, setFulfillment] = useState(null);

  const rgbColor = hexToRgbString(habitColor);
  const canConfirm = fulfillment !== null;

  const FULFILLMENT_OPTIONS = [
    { value: 1, label: "Minimal" },
    { value: 2, label: "Standard" },
    { value: 3, label: "Exceptional" },
  ];

  function activeButtonStyle(isActive) {
    return {
      border: isActive ? `1px solid ${habitColor}` : "1px solid #2e2e2e",
      borderRadius: 4,
      backgroundColor: isActive ? `rgba(${rgbColor}, 0.15)` : "#1a1a1a",
      color: isActive ? habitColor : "#aaaaaa",
      transition: "all 0.1s",
      cursor: "pointer",
    };
  }

  return (
    <div className="pt-[20px] px-4 sm:px-[24px] pb-[24px] border-t border-[#1a1a1a] bg-[#0f0f0f] shadow-[inset_1px_1px_1px_1px_#050505,inset_-1px_-1px_1px_1px_#1a1a1a]">
      {/* fulfillments */}
      <div className="mb-[22px]">
        <div className="text-[10px] text-[#C9C9C9] tracking-[0.18em] uppercase font-iceberg mb-[10px]">
          How well do you think you did?
        </div>

        <div className="flex flex-wrap gap-2 sm:gap-[8px]">
          {FULFILLMENT_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFulfillment(value)}
              className="py-2 px-3 sm:py-[8px] sm:px-[18px] text-[13px] hover:brightness-125 hover:border-gray-500"
              style={{
                ...activeButtonStyle(fulfillment === value),
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-[10px]">
        <button
          onClick={() => canConfirm && onConfirm(fulfillment)}
          disabled={!canConfirm}
          style={{
            padding: "9px 26px",
            backgroundColor: canConfirm ? habitColor : "#1a1a1a",
            color: canConfirm ? "#000" : "#333",
            borderRadius: 4,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.04em",
            transition: "all 0.15s",
          }}
        >
          Log
        </button>
        <button
          onClick={onCancel}
          className="py-[9px] px-[18px] border border-[#2a2a2a] rounded-[4px] text-[13px] text-[#555]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
