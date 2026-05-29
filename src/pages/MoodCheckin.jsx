import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";
import { getMoodCheckins, saveMoodCheckin } from "../api";
import RewardPopup from "../components/RewardPopup";

const moodOptions = [
  { score: 1, emoji: "😞", label: "Very Low" },
  { score: 2, emoji: "😕", label: "Low" },
  { score: 3, emoji: "😐", label: "Neutral" },
  { score: 4, emoji: "😊", label: "Good" },
  { score: 5, emoji: "😄", label: "Great" },
];

const factorOptions = [
  "Poor Sleep",
  "Work Stress",
  "Exercise",
  "Social Media",
  "Good Food",
  "Socializing",
  "Loneliness",
  "Achievement",
];

const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

const getMondayBasedDayIndex = (date) => (date.getDay() + 6) % 7;

const getWeekStart = (date) => {
  const weekStart = new Date(date);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - getMondayBasedDayIndex(weekStart));
  return weekStart;
};

const getCompletedWeekDays = (checkins) => {
  const weekStart = getWeekStart(new Date());
  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setDate(weekStart.getDate() + 7);

  return new Set(
    checkins
      .map((checkin) => new Date(checkin.created_at))
      .filter((date) => date >= weekStart && date < nextWeekStart)
      .map(getMondayBasedDayIndex)
  );
};

export default function MoodCheckin() {
  const navigate = useNavigate();
  const [selectedMood, setSelectedMood] = useState(null);
  const [factors, setFactors] = useState([]);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [completedWeekDays, setCompletedWeekDays] = useState(() => new Set());
  const [reward, setReward] = useState(null);
  const streakCount = completedWeekDays.size;

  useEffect(() => {
    async function loadCheckins() {
      try {
        const response = await getMoodCheckins();
        setCompletedWeekDays(getCompletedWeekDays(Array.isArray(response.data) ? response.data : []));
      } catch (err) {
        console.error("Failed to load check-in streak:", err);
      }
    }

    loadCheckins();
  }, []);

  const toggleFactor = (factor) => {
    setFactors((prev) =>
      prev.includes(factor)
        ? prev.filter((item) => item !== factor)
        : [...prev, factor]
    );
  };

  const handleSubmit = async () => {
    if (!selectedMood || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await saveMoodCheckin({
        mood_score: selectedMood,
        factors,
        note,
      });
      setCompletedWeekDays((prev) => new Set(prev).add(getMondayBasedDayIndex(new Date())));
      setReward({
        title: "Check-in complete",
        message: "You showed up for yourself today. Your streak and AI signals are now a little sharper.",
        points: "+10 clarity points",
      });
      setSubmitted(true);
    } catch (err) {
      console.error("Failed to save:", err);
      alert("Could not save. Is the backend running?");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setSelectedMood(null);
    setFactors([]);
    setNote("");
    setSubmitted(false);
    setReward(null);
  };

  if (submitted) {
    return (
      <div className="success-state">
        <RewardPopup
          open={Boolean(reward)}
          title={reward?.title}
          message={reward?.message}
          points={reward?.points}
          onClose={() => setReward(null)}
          actionLabel="View dashboard"
          onAction={() => navigate("/dashboard")}
        />
        <div className="panel success-card">
          <div className="success-badge">
            <Check size={28} color="#3fb950" />
          </div>
          <p className="page-title" style={{ fontSize: "2.1rem", marginBottom: 8 }}>
            Check-in saved
          </p>
          <p className="panel-copy" style={{ marginBottom: 8 }}>
            Mood: {moodOptions.find((mood) => mood.score === selectedMood)?.emoji}
          </p>
          <p className="panel-copy" style={{ marginBottom: 24 }}>
            Factors: {factors.length > 0 ? factors.join(", ") : "None selected"}
          </p>
          <div className="button-row" style={{ justifyContent: "center" }}>
            <button type="button" onClick={() => navigate("/dashboard")} className="primary-button">
              <Sparkles size={16} />
              Check prediction
            </button>
            <button type="button" onClick={handleReset} className="secondary-button">
              Log another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="page-hero">
        <span className="eyebrow">Daily Reflection</span>
        <h1 className="page-title">Pause for a moment and notice how the day feels.</h1>
        <p className="page-subtitle">
          This check-in flow now leans into a softer, more realistic wellness experience with calm color, less visual noise,
          and gentler interaction states.
        </p>
      </section>

      <section className="checkin-layout">
        <div className="form-card">
          <div className="panel-header">
            <div>
              <p className="panel-title">How are you feeling right now?</p>
              <p className="panel-copy">Pick the tone that feels closest. You can add context below.</p>
            </div>
          </div>
          <div className="mood-grid" style={{ marginBottom: 28 }}>
            {moodOptions.map((mood) => {
              const isSelected = selectedMood === mood.score;
              return (
                <button
                  type="button"
                  key={mood.score}
                  onClick={() => setSelectedMood(mood.score)}
                  className={`mood-button ${isSelected ? "is-selected" : ""}`}
                >
                  <span className="mood-emoji">{mood.emoji}</span>
                  <span style={{ fontSize: 12, fontWeight: isSelected ? 700 : 500 }}>{mood.label}</span>
                </button>
              );
            })}
          </div>

          <div className="panel-header">
            <div>
              <p className="panel-title">What influenced your mood?</p>
              <p className="panel-copy">Choose any factors that shaped how you felt.</p>
            </div>
          </div>
          <div className="factor-list" style={{ marginBottom: 28 }}>
            {factorOptions.map((factor) => {
              const isSelected = factors.includes(factor);
              return (
                <button
                  type="button"
                  key={factor}
                  onClick={() => toggleFactor(factor)}
                  className={`factor-pill ${isSelected ? "is-selected" : ""}`}
                >
                  {factor}
                </button>
              );
            })}
          </div>

          <p className="panel-title" style={{ fontSize: "1rem" }}>
            Any notes? (optional)
          </p>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="How was your day? What's on your mind..."
            rows={3}
            className="text-area"
          />

          <div className="button-row" style={{ marginTop: 20 }}>
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={!selectedMood || isSaving}
              className="primary-button"
            >
              {isSaving ? "Saving..." : selectedMood ? "Save check-in" : "Select a mood first"}
            </button>
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={!selectedMood || isSaving}
              className="primary-button"
            >
              <Sparkles size={16} />
              {isSaving ? "Saving..." : "Save & view reward"}
            </button>
            <button type="button" onClick={handleReset} className="secondary-button">
              Reset
            </button>
          </div>
        </div>

        <aside className="side-card">
          <span className="eyebrow">Consistency Tracker</span>
          <p className="panel-title" style={{ marginTop: 8 }}>
            This week&apos;s streak
          </p>
          <p className="panel-copy" style={{ marginTop: 6 }}>
            {streakCount === 0
              ? "No check-ins logged this week yet. The goal is steadiness, not perfection."
              : `${streakCount} gentle check-in${streakCount === 1 ? "" : "s"} this week. The goal is steadiness, not perfection.`}
          </p>
          <div className="streak-row">
            {weekDays.map((day, index) => (
              <div key={day + index} className="streak-day">
                <div className={`streak-day__box ${completedWeekDays.has(index) ? "is-complete" : ""}`}>
                  {completedWeekDays.has(index) && <Check size={12} color="#a78bfa" />}
                </div>
                <span className="panel-copy">{day}</span>
              </div>
            ))}
          </div>
          <p className="panel-copy" style={{ marginTop: 14 }}>
            {streakCount === 0 ? "Log today to start this week's streak." : `${streakCount} day streak - keep it going.`}
          </p>
          <div className="prediction-row" style={{ marginTop: 18 }}>
            <span className="eyebrow">Small suggestion</span>
            <p className="panel-copy" style={{ marginTop: 8 }}>
              Add one sentence in notes after tougher days. That context will make patterns feel much more human later.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
