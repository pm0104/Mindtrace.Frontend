import { useEffect, useState } from "react";
import { getHabits, getMoodCheckins, getPrediction } from "../api";
import { predictions as fallbackPredictions } from "../data/mockdata";

const factorFlag = (factors, label) => (factors?.includes(label) ? 1 : 0);
const positiveFactors = new Set(["Exercise", "Good Food", "Socializing", "Achievement"]);
const negativeFactors = new Set(["Poor Sleep", "Work Stress", "Social Media", "Loneliness"]);
const dayFormatter = new Intl.DateTimeFormat(undefined, { weekday: "short" });

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const getDateKey = (date) => {
  const value = new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getLastSevenDays = () =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    return {
      key: getDateKey(date),
      day: dayFormatter.format(date),
    };
  });

const countFactors = (factors, source) => factors.filter((factor) => source.has(factor)).length;

const buildWeeklyData = (checkins, habits) => {
  const completedHabits = habits.filter((habit) => habit.done).length;
  const habitScore = habits.length === 0 ? 0 : Math.round((completedHabits / habits.length) * 100);

  if (checkins.length === 0) {
    return getLastSevenDays().map(({ day }) => ({
      day,
      mood: null,
      load: null,
      recovery: null,
      habits: habitScore,
    }));
  }

  const checkinsByDate = new Map();

  [...checkins]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .forEach((checkin) => {
      checkinsByDate.set(getDateKey(checkin.created_at), checkin);
    });

  return getLastSevenDays().map(({ key, day }) => {
    const checkin = checkinsByDate.get(key);
    if (!checkin) {
      return {
        day,
        mood: null,
        load: null,
        recovery: null,
        habits: habitScore,
      };
    }

    const factors = checkin.factors || [];
    const positiveCount = countFactors(factors, positiveFactors);
    const negativeCount = countFactors(factors, negativeFactors);
    const mood = checkin.mood_score;
    const load = clamp(Math.round((6 - mood) * 12 + negativeCount * 13 + Math.max(0, factors.length - positiveCount) * 4), 8, 96);
    const recovery = clamp(Math.round(mood * 15 + positiveCount * 8 + habitScore * 0.18 - negativeCount * 6), 12, 96);

    return {
      day,
      mood,
      load,
      recovery,
      habits: habitScore,
    };
  });
};

const average = (values) => {
  const numbers = values.filter((value) => Number.isFinite(value));
  if (numbers.length === 0) {
    return 0;
  }

  return numbers.reduce((total, value) => total + value, 0) / numbers.length;
};

const getTone = (score) => {
  if (!score) return "Pending";
  if (score >= 4.5) return "Bright";
  if (score >= 3.5) return "Calm";
  if (score >= 2.5) return "Mixed";
  return "Heavy";
};

const getRiskLabel = (burnoutRisk) => {
  if (burnoutRisk >= 70) return "High";
  if (burnoutRisk >= 45) return "Medium";
  return "Low";
};

const buildStatCards = (checkins, habits, weeklyData, predictions) => {
  const moodAverage = average(checkins.map((checkin) => checkin.mood_score));
  const completedHabits = habits.filter((habit) => habit.done).length;
  const routineScore = habits.length === 0 ? 0 : Math.round((completedHabits / habits.length) * 100);
  const recoveryIndex = checkins.length ? Math.round(average(weeklyData.map((item) => item.recovery))) : 0;
  const burnoutRisk = predictions.find((prediction) => prediction.label.includes("Burnout"))?.pct ?? 0;

  return [
    {
      label: "Mood Average",
      value: moodAverage ? `${moodAverage.toFixed(1)} / 5` : "No data",
      sub: checkins.length ? `${checkins.length} check-in${checkins.length === 1 ? "" : "s"} recorded` : "Start with one check-in",
      color: "#7b8f73",
    },
    {
      label: "Routine Score",
      value: habits.length ? `${routineScore}%` : "Not set",
      sub: habits.length ? `${completedHabits} of ${habits.length} habits done today` : "Add habits to shape this score",
      color: "#6f95aa",
    },
    {
      label: "Recovery Index",
      value: recoveryIndex ? `${recoveryIndex}%` : "Pending",
      sub: "Blends mood, support factors, and routines",
      color: "#9b83aa",
    },
    {
      label: "Risk Signal",
      value: burnoutRisk ? getRiskLabel(burnoutRisk) : "Pending",
      sub: burnoutRisk ? `${burnoutRisk}% burnout risk estimate` : "Log a mood to unlock risk signal",
      color: burnoutRisk >= 70 ? "#c77f73" : "#d0a75f",
    },
  ];
};

const buildFooterCards = (checkins, habits, weeklyData) => {
  const completedHabits = habits.filter((habit) => habit.done).length;
  const loggedDays = Math.min(checkins.length, 7);
  const strongestDay =
    checkins.length === 0
      ? null
      : weeklyData
          .filter((item) => Number.isFinite(item.recovery))
          .reduce((best, item) => (best === null || item.recovery > best.recovery ? item : best), null);

  return [
    {
      label: "Check-in rhythm",
      value: `${loggedDays} / 7`,
      note: loggedDays ? "Recent entries are feeding the trend line." : "One check-in starts the weekly view.",
    },
    {
      label: "Strongest recovery",
      value: strongestDay?.day ?? "Pending",
      note: strongestDay ? `${strongestDay.recovery}% recovery index on that day.` : "Recovery appears after your first check-in.",
    },
    {
      label: "Routine support",
      value: habits.length ? `${completedHabits} / ${habits.length}` : "Not set",
      note: habits.length ? "Habit completion now influences the dashboard." : "Add a habit to connect routines with mood.",
    },
  ];
};

export function useMoodData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [moodRes, habitsRes] = await Promise.all([
          getMoodCheckins(),
          getHabits(new Date().toISOString().slice(0, 10)),
        ]);

        const checkins = Array.isArray(moodRes.data) ? moodRes.data : [];
        const habits = Array.isArray(habitsRes.data) ? habitsRes.data : [];
        const weeklyData = buildWeeklyData(checkins, habits);

        let predictions = [
          { ...fallbackPredictions[0], pct: 0, detail: "Fill your mood check-in to estimate burnout risk." },
          { ...fallbackPredictions[1], pct: 0, detail: "Mood factors will unlock this signal." },
          { ...fallbackPredictions[2], pct: 0, detail: "Add mood and habits to shape tomorrow's focus score." },
        ];
        let nudge = "Fill your first mood check-in and add one habit to unlock personalized signals.";

        if (checkins.length > 0) {
          const latest = checkins[0];
          const completedHabits = habits.filter((habit) => habit.done).length;
          const longestStreak = habits.length ? Math.max(...habits.map((habit) => habit.streak || 0)) : 0;
          const completionRate = habits.length ? completedHabits / habits.length : 0;
          const factors = latest.factors || [];
          const note = latest.note || "";

          const predRes = await getPrediction({
            mood_score: latest.mood_score,
            note_length: note.length,
            has_note: note.trim() ? 1 : 0,
            factor_count: factors.length,
            poor_sleep: factorFlag(factors, "Poor Sleep"),
            work_stress: factorFlag(factors, "Work Stress"),
            exercise_factor: factorFlag(factors, "Exercise"),
            social_media_factor: factorFlag(factors, "Social Media"),
            good_food: factorFlag(factors, "Good Food"),
            socializing: factorFlag(factors, "Socializing"),
            loneliness: factorFlag(factors, "Loneliness"),
            achievement: factorFlag(factors, "Achievement"),
            active_habit_count: habits.length,
            completed_habits: completedHabits,
            completion_rate: completionRate,
            longest_streak: longestStreak,
          });

          const pred = predRes.data;
          nudge = pred.nudge;

          predictions = [
            {
              label: "Burnout Risk (3 days)",
              pct: pred.burnout_risk,
              color: pred.burnout_risk > 60 ? "#c77f73" : "#d0a75f",
              detail: `Based on your mood score of ${latest.mood_score}`,
            },
            {
              label: "Anxiety Level",
              pct: pred.anxiety,
              color: pred.anxiety > 60 ? "#c77f73" : "#d0a75f",
              detail: "Based on your recent patterns",
            },
            {
              label: "Focus Score Tomorrow",
              pct: pred.focus_score,
              color: pred.focus_score > 60 ? "#7b8f73" : "#d0a75f",
              detail: "Based on your mood and habits",
            },
          ];
        }

        const routineScore = habits.length ? Math.round((habits.filter((habit) => habit.done).length / habits.length) * 100) : 0;
        const focusPrediction = predictions.find((prediction) => prediction.label.includes("Focus"))?.pct;
        const focusScore = checkins.length ? focusPrediction ?? Math.round(average(weeklyData.map((item) => item.recovery))) : routineScore;
        const latestMood = checkins[0]?.mood_score ?? 0;

        setData({
          weeklyData,
          statCards: buildStatCards(checkins, habits, weeklyData, predictions),
          predictions,
          nudge,
          focusScore: clamp(focusScore, 0, 100),
          tone: getTone(latestMood || 0),
          footerCards: buildFooterCards(checkins, habits, weeklyData),
          hasMoodData: checkins.length > 0,
          hasHabits: habits.length > 0,
          checkins,
          habits,
        });
      } catch (err) {
        console.error(err);
        setError("Could not connect to backend. Is it running?");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { data, loading, error };
}
