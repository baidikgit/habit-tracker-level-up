import { useState, useEffect } from "react";
import { TODAY } from "./components/dateFunctions";

const GUEST_KEY = "levelup_habits";
const OWNER_KEY = "levelup_owner"; // last signed-in user, for offline starts

export function getStorageKey(isAuthLoaded, userId) {
  const ownerId = isAuthLoaded ? userId : localStorage.getItem(OWNER_KEY);
  return ownerId ? `${GUEST_KEY}:${ownerId}` : GUEST_KEY;
}

function readHabits(storageKey) {
  try {
    // First sign-in: the account takes over the guest habits
    const saved =
      localStorage.getItem(storageKey) ?? localStorage.getItem(GUEST_KEY);
    return (JSON.parse(saved) ?? []).map((habit) =>
      habit.type === "negative" ? { ...habit, frequency: "daily" } : habit,
    );
  } catch {
    return []; // corrupted data should not blank the app
  }
}

export function useHabits(storageKey) {
  const [habits, setHabits] = useState(() => readHabits(storageKey));

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(habits));
    if (storageKey === GUEST_KEY) return;
    localStorage.removeItem(GUEST_KEY); // saved above, so safe to remove
    localStorage.setItem(OWNER_KEY, storageKey.split(":")[1]);
  }, [habits, storageKey]);

  // Applies `change` to the one matching habit
  function updateHabit(habitId, change) {
    setHabits((previous) =>
      previous.map((habit) =>
        habit.id === habitId ? { ...habit, ...change(habit) } : habit,
      ),
    );
  }

  function addHabit(habitData) {
    const newHabit = {
      ...habitData,
      id: crypto.randomUUID(),
      createdAt: TODAY,
      currentStreakStart: TODAY,
      logs: [],
    };
    setHabits((previous) => [...previous, newHabit]);
  }

  function editHabit(habitId, updatedData) {
    updateHabit(habitId, () => updatedData);
  }

  function deleteHabit(habitId) {
    setHabits((previous) => previous.filter((habit) => habit.id !== habitId));
  }

  // Replaces any existing log for that date
  function withLog(habit, newLog) {
    return [...habit.logs.filter((log) => log.date !== newLog.date), newLog];
  }

  function logHabit(habitId, date, fulfillment) {
    updateHabit(habitId, (habit) => ({
      logs: withLog(habit, { date, completed: true, fulfillment }),
    }));
  }

  function logRelapse(habitId) {
    updateHabit(habitId, (habit) => ({
      currentStreakStart: TODAY,
      logs: withLog(habit, { date: TODAY, status: "broken" }),
    }));
  }

  return { habits, addHabit, editHabit, deleteHabit, logHabit, logRelapse };
}
