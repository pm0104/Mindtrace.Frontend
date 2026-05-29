import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock3, Flame, Loader, Plus, Trash2 } from "lucide-react";
import { createHabit, deleteHabit as deleteHabitRequest, getHabits, updateHabit } from "../api";
import RewardPopup from "../components/RewardPopup";

const getHabitMeta = (habit) => {
  if (habit.done) {
    return {
      status: "Done today",
      icon: CheckCircle2,
      color: "#8ab39a",
    };
  }

  if (habit.streak >= 7) {
    return {
      status: "Best streak",
      icon: Flame,
      color: "#cb8e88",
    };
  }

  return {
    status: "In progress",
    icon: Clock3,
    color: "#d7b97a",
  };
};

const getTodayKey = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function HabitLogger() {
  const [newHabit, setNewHabit] = useState("");
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [reward, setReward] = useState(null);

  useEffect(() => {
    let isActive = true;

    const loadHabits = async () => {
      try {
        const today = getTodayKey();
        const response = await getHabits(today);
        if (isActive) {
          setHabits(Array.isArray(response.data) ? response.data : []);
          setError("");
        }
      } catch (err) {
        console.error("Failed to load habits:", err);
        if (isActive) {
          setError("Could not load habits. Please make sure the backend is running.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadHabits();

    return () => {
      isActive = false;
    };
  }, []);

  const { completedCount, totalCount, completionPct, longestStreak, needsCare } = useMemo(() => {
    const total = habits.length;
    const completed = habits.filter((habit) => habit.done).length;
    const longest = habits.reduce((best, habit) => Math.max(best, habit.streak ?? 0), 0);
    const nextHabit = habits.find((habit) => !habit.done)?.label ?? "All caught up";

    return {
      completedCount: completed,
      totalCount: total,
      completionPct: total === 0 ? 0 : Math.round((completed / total) * 100),
      longestStreak: longest,
      needsCare: nextHabit,
    };
  }, [habits]);

  const addHabit = async () => {
    const trimmedHabit = newHabit.trim();

    if (!trimmedHabit || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await createHabit({
        label: trimmedHabit,
        done: false,
        streak: 0,
      });
      setHabits((currentHabits) => [...currentHabits, response.data]);
      setNewHabit("");
      setError("");
    } catch (err) {
      console.error("Failed to create habit:", err);
      setError("We couldn't add that habit right now.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleHabit = async (habit) => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await updateHabit(habit.id, { done: !habit.done, date: getTodayKey() });
      setHabits((currentHabits) =>
        currentHabits.map((currentHabit) => (currentHabit.id === habit.id ? response.data : currentHabit)),
      );
      if (!habit.done && response.data.done) {
        setReward({
          title: "Habit complete",
          message: `${habit.label} is done for today. Small wins like this make the routine easier to repeat.`,
          points: "+5 consistency points",
        });
      }
      setError("");
    } catch (err) {
      console.error("Failed to update habit:", err);
      setError("We couldn't update that habit right now.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeHabit = async (habitId) => {
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await deleteHabitRequest(habitId);
      setHabits((currentHabits) => currentHabits.filter((habit) => habit.id !== habitId));
      setError("");
    } catch (err) {
      console.error("Failed to delete habit:", err);
      setError("We couldn't delete that habit right now.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page">
      <RewardPopup
        open={Boolean(reward)}
        title={reward?.title}
        message={reward?.message}
        points={reward?.points}
        onClose={() => setReward(null)}
      />
      <section className="page-hero page-hero--split">
        <div>
          <span className="eyebrow">Consistency Tracker</span>
          <h1 className="page-title">Build routines that feel supportive, not punishing.</h1>
          <p className="page-subtitle" style={{ marginTop: 14 }}>
            Add habits, mark them done, and keep the day focused on small routines you can actually sustain.
          </p>
        </div>
        <aside className="hero-aside">
          <span className="eyebrow">Weekly signal</span>
          <p className="hero-aside__value">{completionPct}%</p>
          <div className="progress" aria-label="Habit completion progress">
            <span style={{ width: `${completionPct}%`, background: "linear-gradient(90deg, #8ab39a, #b8a5c8)" }} />
          </div>
          <p className="panel-copy">
            {completedCount === totalCount && totalCount > 0
              ? "Everything on your list is complete today."
              : `${completedCount} of ${totalCount} habits are done so far today.`}
          </p>
        </aside>
      </section>

      <section className="habits-layout">
        <div className="panel">
          <div className="panel-header">
            <div>
              <p className="panel-title">Active habits</p>
              <p className="panel-copy">A cleaner view of your routines, streaks, and what needs support next.</p>
            </div>
          </div>

          <form
            className="habit-form"
            onSubmit={(event) => {
              event.preventDefault();
              addHabit();
            }}
          >
            <input
              type="text"
              value={newHabit}
              onChange={(event) => setNewHabit(event.target.value)}
              placeholder="Add a habit like drink water or stretch"
              className="habit-input"
              aria-label="New habit"
              disabled={isSaving}
            />
            <button type="submit" className="primary-button habit-form__button" disabled={isSaving}>
              <Plus size={16} />
              {isSaving ? "Saving..." : "Add habit"}
            </button>
          </form>

          {error ? (
            <div className="prediction-row" style={{ marginBottom: 16 }}>
              <div className="panel-header" style={{ alignItems: "center", marginBottom: 0 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#cb8e88", fontWeight: 700 }}>
                  <AlertCircle size={16} />
                  Sync issue
                </span>
              </div>
              <p className="panel-copy" style={{ marginTop: 8 }}>
                {error}
              </p>
            </div>
          ) : null}

          {loading ? (
            <div className="habit-empty">
              <Loader size={20} className="loader-screen__spinner" color="#b8a5c8" />
              <p className="panel-copy" style={{ marginTop: 12 }}>
                Loading your habits...
              </p>
            </div>
          ) : (
            <div className="habit-list">
              {habits.length === 0 ? (
                <div className="habit-empty">
                  <p className="panel-title" style={{ fontSize: "1rem" }}>
                    No habits yet
                  </p>
                  <p className="panel-copy">Add your first one above and it will appear here right away.</p>
                </div>
              ) : (
                habits.map((habit) => {
                  const { icon: Icon, status, color } = getHabitMeta(habit);

                  return (
                    <div key={habit.id} className={`habit-row ${habit.done ? "is-complete" : ""}`}>
                      <div className="habit-row__left">
                        <button
                          type="button"
                          className={`habit-toggle ${habit.done ? "is-complete" : ""}`}
                          onClick={() => toggleHabit(habit)}
                          aria-pressed={habit.done}
                          aria-label={`Mark ${habit.label} as ${habit.done ? "not done" : "done"}`}
                          disabled={isSaving}
                        >
                          <div className="habit-row__icon" style={{ background: `${color}22` }}>
                            <Icon size={20} color={color} />
                          </div>
                        </button>
                        <div>
                          <p className="panel-title" style={{ fontSize: "1rem", marginBottom: 4 }}>
                            {habit.label}
                          </p>
                          <p className="panel-copy">{status}</p>
                        </div>
                      </div>
                      <div className="habit-row__actions">
                        <p style={{ margin: 0, fontSize: 14, color, fontWeight: 700 }}>
                          {habit.streak} {habit.streak === 1 ? "day" : "days"}
                        </p>
                        <button
                          type="button"
                          className="icon-button habit-delete"
                          onClick={() => removeHabit(habit.id)}
                          aria-label={`Delete ${habit.label}`}
                          disabled={isSaving}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        <aside className="side-card">
          <span className="eyebrow">Habit Snapshot</span>
          <div className="habit-kpis" style={{ marginTop: 16 }}>
            <div className="mini-card" style={{ background: "var(--bg-soft-sage)" }}>
              <span className="eyebrow">Completed</span>
              <p className="mini-card__value">
                {completedCount} / {totalCount}
              </p>
            </div>
            <div className="mini-card" style={{ background: "var(--bg-soft-blue)" }}>
              <span className="eyebrow">Longest streak</span>
              <p className="mini-card__value">{longestStreak} days</p>
            </div>
            <div className="mini-card" style={{ background: "var(--bg-soft-peach)" }}>
              <span className="eyebrow">Needs care</span>
              <p className="mini-card__value">{needsCare}</p>
            </div>
          </div>

          <div className="prediction-row" style={{ marginTop: 18 }}>
            <span className="eyebrow">Coach note</span>
            <p className="panel-copy" style={{ marginTop: 8 }}>
              Keep one recovery habit and one activation habit visible each day. It makes the system feel doable and realistic.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
