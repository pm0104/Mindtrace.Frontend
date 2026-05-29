// Raw data only. The dashboard hook turns real user entries into this shape.
export const weeklyData = [
  { day: "Mon", mood: 3, load: 58, recovery: 52, habits: 42 },
  { day: "Tue", mood: 4, load: 43, recovery: 67, habits: 58 },
  { day: "Wed", mood: 2, load: 76, recovery: 38, habits: 46 },
  { day: "Thu", mood: 3, load: 61, recovery: 54, habits: 64 },
  { day: "Fri", mood: 4, load: 36, recovery: 72, habits: 72 },
  { day: "Sat", mood: 5, load: 24, recovery: 84, habits: 88 },
  { day: "Sun", mood: 4, load: 31, recovery: 78, habits: 78 },
];

export const statCards = [
  { label: "Mood Average", value: "4.0 / 5", sub: "Steady across the week", color: "#7b8f73" },
  { label: "Routine Score", value: "64%", sub: "Habits are supporting recovery", color: "#6f95aa" },
  { label: "Recovery Index", value: "65%", sub: "Best on low-load days", color: "#9b83aa" },
  { label: "Risk Signal", value: "Medium", sub: "Watch load and rest balance", color: "#c77f73" },
];

export const predictions = [
  { label: "Burnout Risk (3 days)", pct: 62, color: "#c77f73", detail: "Load has been slightly higher than recovery" },
  { label: "Anxiety Level", pct: 45, color: "#d0a75f", detail: "Moderate signal from recent factor patterns" },
  { label: "Focus Score Tomorrow", pct: 70, color: "#7b8f73", detail: "Supported by mood and routine consistency" },
];
