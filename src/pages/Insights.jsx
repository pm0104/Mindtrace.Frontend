import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BrainCircuit, CheckCircle2, Compass, LineChart, Loader, ShieldAlert, Sparkles, Target } from "lucide-react";
import { useMoodData } from "../hooks/useMoodData";

const negativeFactors = new Set(["Poor Sleep", "Work Stress", "Social Media", "Loneliness"]);
const positiveFactors = new Set(["Exercise", "Good Food", "Socializing", "Achievement"]);

const average = (values) => {
  const numbers = values.filter((value) => Number.isFinite(value));
  if (numbers.length === 0) {
    return 0;
  }

  return numbers.reduce((total, value) => total + value, 0) / numbers.length;
};

const countByFactor = (checkins) =>
  checkins.reduce((counts, checkin) => {
    (checkin.factors || []).forEach((factor) => {
      counts[factor] = (counts[factor] || 0) + 1;
    });
    return counts;
  }, {});

const getPrediction = (predictions, name) => predictions.find((prediction) => prediction.label.includes(name))?.pct ?? 0;

function buildAdvancedInsights(data) {
  const checkins = data.checkins || [];
  const habits = data.habits || [];
  const recentCheckins = checkins.slice(0, 7);
  const factorCounts = countByFactor(recentCheckins);
  const factorEntries = Object.entries(factorCounts).sort((a, b) => b[1] - a[1]);
  const topFactor = factorEntries[0]?.[0] ?? "No clear factor yet";
  const topNegativeFactor = factorEntries.find(([factor]) => negativeFactors.has(factor))?.[0];
  const topPositiveFactor = factorEntries.find(([factor]) => positiveFactors.has(factor))?.[0];
  const completedHabits = habits.filter((habit) => habit.done).length;
  const habitRate = habits.length ? Math.round((completedHabits / habits.length) * 100) : 0;
  const avgMood = average(recentCheckins.map((checkin) => checkin.mood_score));
  const latestMood = recentCheckins[0]?.mood_score ?? 0;
  const oldestMood = recentCheckins.at(-1)?.mood_score ?? latestMood;
  const moodDelta = latestMood - oldestMood;
  const burnoutRisk = getPrediction(data.predictions, "Burnout");
  const anxietyLevel = getPrediction(data.predictions, "Anxiety");
  const focusScore = getPrediction(data.predictions, "Focus");

  const recommendations = [];

  if (burnoutRisk >= 60 || topNegativeFactor) {
    recommendations.push({
      title: "Reduce the strongest pressure signal",
      priority: burnoutRisk >= 70 ? "High priority" : "Medium priority",
      icon: ShieldAlert,
      color: "#c77f73",
      why: topNegativeFactor
        ? `${topNegativeFactor} is showing up most often in recent check-ins, and burnout risk is ${burnoutRisk}%.`
        : `Burnout risk is currently ${burnoutRisk}%, so load needs a little more attention.`,
      action: topNegativeFactor === "Poor Sleep"
        ? "Protect a fixed sleep window tonight and avoid adding one more demanding task after dinner."
        : topNegativeFactor === "Work Stress"
          ? "Move one non-urgent task out of today and create a 20-minute shutdown block before the evening."
          : topNegativeFactor === "Social Media"
            ? "Set a hard social scroll cutoff and replace the first 15 minutes with a lower-stimulation habit."
            : "Pick one pressure source and reduce it by one small notch for the next 24 hours.",
    });
  }

  if (focusScore < 65) {
    recommendations.push({
      title: "Build a cleaner focus runway",
      priority: "Next best move",
      icon: Target,
      color: "#6f95aa",
      why: `Tomorrow's focus score is ${focusScore}%, which suggests your next day needs fewer context switches.`,
      action: "Choose one priority for the first work block, then delay messages and heavy decisions until after that block.",
    });
  }

  if (habitRate < 70) {
    recommendations.push({
      title: "Shrink the habit system",
      priority: "Stability move",
      icon: CheckCircle2,
      color: "#7b8f73",
      why: habits.length
        ? `You completed ${completedHabits} of ${habits.length} habits today. A smaller routine will be easier to repeat.`
        : "No habits are active yet, so the AI has no routine signal to compare with mood.",
      action: habits.length
        ? "Keep only two habits visible tomorrow: one recovery habit and one activation habit."
        : "Add one tiny habit that takes under two minutes, then let the system learn from it.",
    });
  }

  if (topPositiveFactor) {
    recommendations.push({
      title: "Repeat the strongest support factor",
      priority: "Protective pattern",
      icon: Sparkles,
      color: "#9b83aa",
      why: `${topPositiveFactor} appears as a support signal in your recent logs.`,
      action: `Schedule a small version of ${topPositiveFactor.toLowerCase()} again within the next day instead of waiting for motivation.`,
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      title: "Maintain the current recovery rhythm",
      priority: "Steady state",
      icon: Compass,
      color: "#7b8f73",
      why: "Your recent mood, routine, and prediction signals are balanced enough to avoid a big intervention.",
      action: "Keep today simple: one focused block, one recovery habit, and one honest check-in later.",
    });
  }

  const forecast = [
    {
      label: "Mood direction",
      value: moodDelta > 0 ? "Improving" : moodDelta < 0 ? "Softening" : "Stable",
      detail: avgMood ? `Recent average is ${avgMood.toFixed(1)} / 5.` : "Needs mood data.",
    },
    {
      label: "Top trigger",
      value: topFactor,
      detail: factorEntries.length ? `${topFactor} appeared ${factorEntries[0][1]} time${factorEntries[0][1] === 1 ? "" : "s"}.` : "No factor pattern yet.",
    },
    {
      label: "Routine reliability",
      value: habits.length ? `${habitRate}%` : "Pending",
      detail: habits.length ? `${completedHabits} of ${habits.length} habits are complete today.` : "Add one habit to unlock this signal.",
    },
  ];

  return {
    recommendations: recommendations.slice(0, 4),
    forecast,
    scores: [
      { label: "Burnout risk", value: burnoutRisk, color: burnoutRisk >= 60 ? "#c77f73" : "#d0a75f" },
      { label: "Anxiety level", value: anxietyLevel, color: anxietyLevel >= 60 ? "#c77f73" : "#d0a75f" },
      { label: "Focus outlook", value: focusScore || data.focusScore, color: focusScore >= 65 ? "#7b8f73" : "#6f95aa" },
    ],
  };
}

export default function Insights() {
  const navigate = useNavigate();
  const { data, loading, error } = useMoodData();
  const insightModel = useMemo(() => (data ? buildAdvancedInsights(data) : null), [data]);

  if (loading) {
    return (
      <div className="loader-screen">
        <div className="panel" style={{ textAlign: "center" }}>
          <Loader size={28} color="#b8a5c8" className="loader-screen__spinner" />
          <p className="panel-copy" style={{ marginTop: 12 }}>
            Reading your patterns...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="panel" style={{ maxWidth: 480 }}>
          <p className="panel-title">Insights are not available yet</p>
          <p className="panel-copy" style={{ marginTop: 8 }}>
            Error: {error}
          </p>
        </div>
      </div>
    );
  }

  const needsSetup = !data.hasMoodData || !data.hasHabits;

  return (
    <div className="page">
      <section className="page-hero page-hero--split insights-hero">
        <div>
          <span className="eyebrow">Advanced AI Insights</span>
          <h1 className="page-title">Specific suggestions from your mood and routine patterns.</h1>
          <p className="page-subtitle" style={{ marginTop: 14 }}>
            This view turns prediction scores, repeated factors, and habit reliability into concrete next moves.
          </p>
        </div>
        <aside className="hero-aside">
          <span className="eyebrow">AI read</span>
          <p className="hero-aside__value">{needsSetup ? "Setup" : data.tone}</p>
          <p className="panel-copy">
            {needsSetup
              ? "Fill one mood check-in and one habit to unlock sharper suggestions."
              : data.nudge}
          </p>
        </aside>
      </section>

      {needsSetup && (
        <section className="onboarding-panel">
          <div>
            <span className="eyebrow">Missing inputs</span>
            <p className="panel-title">Insights need mood and habit data before they can get personal.</p>
            <p className="panel-copy">Add both once, then return here for more targeted recommendations.</p>
          </div>
          <div className="onboarding-actions">
            <button type="button" className="primary-button" onClick={() => navigate("/checkin")}>
              Fill mood
              <ArrowRight size={16} />
            </button>
            <button type="button" className="secondary-button" onClick={() => navigate("/habits")}>
              Add habit
            </button>
          </div>
        </section>
      )}

      <section className="insights-score-grid">
        {insightModel.scores.map((score, index) => (
          <div key={score.label} className="insight-score" style={{ "--row-delay": `${index * 90}ms` }}>
            <span className="eyebrow">{score.label}</span>
            <p className="insight-score__value" style={{ color: score.color }}>
              {score.value}%
            </p>
            <div className="progress progress--animated" style={{ "--bar-width": `${score.value}%`, "--row-delay": `${index * 90}ms` }}>
              <span style={{ background: score.color }} />
            </div>
          </div>
        ))}
      </section>

      <section className="insights-layout">
        <div className="panel insights-panel">
          <div className="panel-header">
            <div>
              <p className="panel-title">Recommended interventions</p>
              <p className="panel-copy">Prioritized by risk, repeated triggers, and routine strength.</p>
            </div>
            <BrainCircuit size={22} color="#8e83ad" />
          </div>

          <div className="insight-recommendations">
            {insightModel.recommendations.map((item, index) => {
              const Icon = item.icon;

              return (
                <article key={item.title} className="insight-card" style={{ "--row-delay": `${index * 90}ms` }}>
                  <div className="insight-card__icon" style={{ color: item.color }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <div className="insight-card__topline">
                      <p className="panel-title" style={{ fontSize: "1.02rem" }}>{item.title}</p>
                      <span>{item.priority}</span>
                    </div>
                    <p className="panel-copy" style={{ marginTop: 8 }}>{item.why}</p>
                    <p className="insight-action">{item.action}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="side-card insights-side">
          <div className="panel-header">
            <div>
              <p className="panel-title">Pattern forecast</p>
              <p className="panel-copy">What the AI is watching next.</p>
            </div>
            <LineChart size={20} color="#6f95aa" />
          </div>

          <div className="insight-list">
            {insightModel.forecast.map((item) => (
              <div key={item.label} className="insight-row">
                <span className="eyebrow">{item.label}</span>
                <p className="mini-card__value">{item.value}</p>
                <p className="panel-copy" style={{ marginTop: 6 }}>{item.detail}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
