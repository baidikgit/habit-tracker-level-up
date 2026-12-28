import { useState, useEffect } from "react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserButton,
  useAuth,
} from "@clerk/clerk-react";
import { useHabits, getStorageKey } from "./useHabits";
import { TODAY, toDateString, refreshDates } from "./components/dateFunctions";
import { HabitRow } from "./components/HabitRow";
import { HabitForm } from "./components/HabitForm";

// Re-renders the app when the date changes (PWA left open overnight)
function useDateRollover() {
  const [, setToday] = useState(TODAY);

  useEffect(() => {
    function checkDate() {
      if (toDateString(new Date()) === TODAY) return;
      refreshDates();
      setToday(TODAY);
    }
    const timer = setInterval(checkDate, 60_000);
    document.addEventListener("visibilitychange", checkDate);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkDate);
    };
  }, []);
}

export default function App() {
  const { isLoaded, userId } = useAuth();
  const storageKey = getStorageKey(isLoaded, userId);

  // `key` gives each account its own fresh state
  return <HabitBoard key={storageKey} storageKey={storageKey} />;
}

function HabitBoard({ storageKey }) {
  useDateRollover();
  const { habits, addHabit, editHabit, deleteHabit, logHabit, logRelapse } =
    useHabits(storageKey);
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <>
      <div style={{ position: "absolute", top: 50, right: 50, zIndex: 50 }}>
        <SignedOut>
          <SignInButton mode="modal">
            <button
              className="hover:brightness-125 hover:border-gray-500"
              style={{
                padding: "6px 14px",

                border: "1px solid #10b981",
                borderRadius: 4,
                background: "#161616",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: "#10b981",
                cursor: "pointer",
                textTransform: "uppercase",
                boxShadow: "0 0 10px rgba(16, 185, 129, 0.1)",
                transition: "all 0.15s",
              }}
            >
              Sign In
            </button>
          </SignInButton>
        </SignedOut>

        {/* If logged in, show the Clerk user avatar */}
        <SignedIn>
          <UserButton
            afterSignOutUrl="/"
            appearance={{
              elements: {
                avatarBox: {
                  width: 28,
                  height: 28,
                  border: "1px solid #2a2a2a",
                },
              },
            }}
          />
        </SignedIn>
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", paddingBottom: 80 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            padding: "48px 24px 22px",
            borderBottom: "1px solid #1a1a1a",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Iceberg', sans-serif",
                fontSize: 20,
                color: "#10b981",
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                textShadow: "0 0 8px rgba(16, 185, 129, 0.4)",
                marginBottom: 8,
              }}
            >
              Level-UP
            </div>

            <div
              style={{
                fontSize: 35,
                letterSpacing: "-0.01em",
              }}
            >
              Habits
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="hover:brightness-125 shadow-[inset_1px_0px_1px_1px_#050505,inset_-1px_-1px_1px_1px_#1a1a1a]"
            style={{
              padding: "10px 20px",
              borderRadius: 4,
              background: "#161616",
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: "0.08em",
              color: "#888",

              transition: "all 0.15s",
            }}
          >
            + Add Habit
          </button>
        </div>

        <div>
          {habits.length === 0 ? (
            <div
              style={{
                padding: "60px 24px",
                fontFamily: "'Iceberg', sans-serif",
                fontSize: 12,
                color: "#2e2e2e",
                letterSpacing: "0.1em",
              }}
            >
              No habits yet. Add one to begin.
            </div>
          ) : (
            habits.map((habit, index) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                habitIndex={index}
                onLog={logHabit}
                onDelete={deleteHabit}
                onEdit={editHabit}
                onBreakLog={logRelapse}
              />
            ))
          )}
        </div>
      </div>

      {showAddModal && (
        <HabitForm
          onSave={addHabit}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </>
  );
}
