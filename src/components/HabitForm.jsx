import { useState } from "react";

// Turns a stored frequency into the form's segment value
function toFormFrequency(frequency) {
  if (frequency?.type === "weekly_count") return "weekly";
  if (frequency?.type === "monthly_count") return "monthly";
  return frequency?.type ?? frequency ?? "daily";
}

// Keeps a typed number inside the allowed range
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number(value) || min));
}

function SegmentButton({ value, currentValue, onSelect, children }) {
  const isActive = currentValue === value;
  return (
    <button
      onClick={() => onSelect(value)}
      style={{
        flex: 1,
        padding: "9px 0",
        border: isActive ? "1px solid #555" : "1px solid #252525",
        borderRadius: 4,
        background: isActive ? "#252525" : "#141414",
        color: isActive ? "#ddd" : "#444",
        fontSize: 13,
        fontWeight: 500,
        letterSpacing: "0.04em",
        transition: "all 0.15s",
      }}
    >
      {children}
    </button>
  );
}

// Used for both adding (no `habit`) and editing
export function HabitForm({ habit, onSave, onClose }) {
  const isEditing = Boolean(habit);
  const [name, setName] = useState(habit?.name ?? "");
  const [frequency, setFrequency] = useState(toFormFrequency(habit?.frequency));
  const [customDays, setCustomDays] = useState(habit?.frequency?.every ?? 2);
  const [timesCount, setTimesCount] = useState(
    String(habit?.frequency?.times ?? 1),
  );
  const [type, setType] = useState(habit?.type ?? "positive");
  const maxTimes = frequency === "weekly" ? 7 : 31;

  // Clamp at save time, so switching weekly/monthly can't keep a bad count
  function buildFrequency() {
    if (type === "negative") return "daily";
    if (frequency === "custom")
      return { type: "custom", every: clamp(customDays, 2, 30) };
    if (frequency === "weekly" || frequency === "monthly")
      return {
        type: `${frequency}_count`,
        times: clamp(timesCount, 1, maxTimes),
      };
    return frequency;
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({ name: name.trim(), frequency: buildFrequency(), type });
    onClose();
  }

  // Shared styles used multiple times
  const fieldLabelStyle = {
    display: "block",
    fontSize: 10,
    color: "#484848",
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    fontFamily: "'Iceberg', sans-serif",
    marginBottom: 8,
  };

  const textInputStyle = {
    width: "100%",
    padding: "10px 12px",
    background: "#1a1a1a",
    border: "1px solid #2e2e2e",
    borderRadius: 4,
    fontSize: 16,
    color: "#e0e0e0",
    outline: "none",
  };

  return (
    // Clicking the backdrop closes the modal
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.82)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
      }}
    >
      {/* Clicking inside the modal does not close it */}
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          background: "#161616",
          border: "1px solid #2a2a2a",
          borderRadius: 8,
          padding: "36px",
          width: 440,
          maxWidth: "92vw",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 400, marginBottom: 28 }}>
          {isEditing ? "Edit Habit" : "New Habit"}
        </div>

        {/* Name */}
        <div style={{ marginBottom: 20 }}>
          <label style={fieldLabelStyle}>Name</label>
          <input
            autoFocus
            style={textInputStyle}
            placeholder="e.g. Morning Run"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && handleSave()}
          />
        </div>

        {/* Frequency */}
        {type === "positive" && (
          <div style={{ marginBottom: 20 }}>
            <label style={fieldLabelStyle}>Frequency</label>
            <div style={{ display: "flex", gap: 6 }}>
              <SegmentButton
                value="daily"
                currentValue={frequency}
                onSelect={setFrequency}
              >
                Daily
              </SegmentButton>
              <SegmentButton
                value="weekly"
                currentValue={frequency}
                onSelect={setFrequency}
              >
                Weekly
              </SegmentButton>
              <SegmentButton
                value="monthly"
                currentValue={frequency}
                onSelect={setFrequency}
              >
                Monthly
              </SegmentButton>
              <SegmentButton
                value="custom"
                currentValue={frequency}
                onSelect={setFrequency}
              >
                Custom
              </SegmentButton>
            </div>
            {(frequency === "weekly" || frequency === "monthly") && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginTop: 12,
                }}
              >
                <input
                  value={timesCount}
                  placeholder={
                    frequency === "weekly" ? "1 - 7 days" : "1 - 31 days"
                  }
                  onChange={(e) => {
                    if (!/^\d*$/.test(e.target.value)) return; // block letters
                    setTimesCount(e.target.value);
                  }}
                  onBlur={() =>
                    setTimesCount(String(clamp(timesCount, 1, maxTimes)))
                  }
                  style={textInputStyle}
                />
                <span style={{ fontSize: 13, color: "#b7b7b7" }}>
                  {frequency === "weekly" ? "times / week" : "times / month"}
                </span>
              </div>
            )}

            {frequency === "custom" && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginTop: 12,
                }}
              >
                <span style={{ fontSize: 13, color: "#555" }}>Once every</span>
                <input
                  type="number"
                  min={2}
                  max={30}
                  value={customDays}
                  onChange={(event) =>
                    setCustomDays(Number(event.target.value))
                  }
                  style={{ ...textInputStyle, width: 72 }}
                />
                <span style={{ fontSize: 13, color: "#555" }}>days</span>
              </div>
            )}
          </div>
        )}

        {/* Type is fixed once a habit exists */}
        {!isEditing && (
        <div style={{ marginBottom: 30 }}>
          <label style={fieldLabelStyle}>Type</label>
          <div style={{ display: "flex", gap: 6 }}>
            <SegmentButton
              value="positive"
              currentValue={type}
              onSelect={setType}
            >
              Build (positive)
            </SegmentButton>
            <SegmentButton
              value="negative"
              currentValue={type}
              onSelect={setType}
            >
              Break (negative)
            </SegmentButton>
          </div>
        </div>

        )}

        {type === "negative" && !isEditing && (
          <div className="mb-5 p-4 border border-[#2a2a2a] rounded text-sm text-[#666] leading-relaxed">
            You'll be checked in{" "}
            <span className="text-[#888]">daily for the first 7 days</span>,
            then <span className="text-[#888]">every 3 days until day 21</span>,
            then <span className="text-[#888]">weekly</span>. Not responding
            means you stayed clean. If you slip, your streak resets — but your
            history stays.
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              padding: "9px 20px",
              border: "1px solid #2a2a2a",
              borderRadius: 4,
              fontSize: 13,
              color: "#555",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            style={{
              padding: "9px 24px",
              backgroundColor: name.trim() ? "#22c55e" : "#1a1a1a",
              color: name.trim() ? "#000" : "#333",
              border: "none",
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: "0.04em",
              transition: "all 0.15s",
            }}
          >
            {isEditing ? "Save Edit" : "Add Habit"}
          </button>
        </div>
      </div>
    </div>
  );
}
