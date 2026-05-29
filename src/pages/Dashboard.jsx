import { Activity, ArrowRight, CalendarCheck2, Gauge, ListChecks, Loader, Moon, ShieldCheck, Smile, Sparkles, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "../components/StatCard";
import { useMoodData } from "../hooks/useMoodData";

const icons = [
  <Smile size={18} />,
  <CalendarCheck2 size={18} />,
  <Moon size={18} />,
  <ShieldCheck size={18} />,
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="chart-tooltip">
      <span className="eyebrow">{label}</span>
      {payload
        .filter((entry) => entry.value !== null && entry.value !== undefined)
        .map((entry) => (
          <div key={entry.dataKey} className="chart-tooltip__row">
            <span className="chart-tooltip__dot" style={{ background: entry.color }} />
            <span>{entry.name}</span>
            <strong>{Math.round(entry.value)}</strong>
          </div>
        ))}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, loading, error } = useMoodData();

  if (loading) {
    return (
      <div className="loader-screen">
        <div className="panel" style={{ textAlign: "center" }}>
          <Loader size={28} color="#b8a5c8" className="loader-screen__spinner" />
          <p className="panel-copy" style={{ marginTop: 12 }}>
            Gathering your weekly wellness snapshot...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <div className="panel" style={{ maxWidth: 480 }}>
          <p className="panel-title">We couldn&apos;t load your dashboard</p>
          <p className="panel-copy" style={{ marginTop: 8 }}>
            Error: {error}
          </p>
        </div>
      </div>
    );
  }

  const { weeklyData, statCards, predictions, focusScore, tone, footerCards, hasMoodData, hasHabits } = data;
  const shouldShowOnboarding = !hasMoodData || !hasHabits;
  const focusGaugeData = [{ name: "Focus outlook", value: focusScore, fill: focusScore >= 60 ? "#7b8f73" : "#d0a75f" }];

  return (
    <div className="page">
      <section className="page-hero page-hero--split dashboard-hero">
        <div>
          <span className="eyebrow">Weekly Wellness Overview</span>
          <h1 className="page-title">Your weekly signals, shaped into one calm read.</h1>
          <p className="page-subtitle" style={{ marginTop: 14 }}>
            Mood, load, recovery, and routines now sit together, so the important pattern shows up before the numbers get noisy.
          </p>
          <div className="hero-metrics" style={{ marginTop: 20 }}>
            <span className="hero-chip">Mood trend</span>
            <span className="hero-chip">Recovery index</span>
            <span className="hero-chip">Routine support</span>
          </div>
        </div>
        <aside className="hero-aside hero-aside--gauge">
          <div>
            <span className="eyebrow">Today&apos;s tone</span>
            <p className="hero-aside__value">{tone}</p>
          </div>
          <div className="hero-signal-tile" aria-hidden="true">
            <Activity size={28} />
          </div>
          <p className="panel-copy">Focus outlook is tracking at {focusScore}% from your latest mood and routine signals.</p>
        </aside>
      </section>

      {shouldShowOnboarding && (
        <section className="onboarding-panel">
          <div>
            <span className="eyebrow">Start here</span>
            <p className="panel-title">Fill your mood and habits to unlock your real dashboard.</p>
            <p className="panel-copy">
              MindTrace needs one mood check-in and at least one habit before the charts and AI signals become personal.
            </p>
          </div>
          <div className="onboarding-actions">
            <button type="button" className="primary-button" onClick={() => navigate("/checkin")}>
              <Smile size={16} />
              Fill mood
              <ArrowRight size={16} />
            </button>
            <button type="button" className="secondary-button" onClick={() => navigate("/habits")}>
              <ListChecks size={16} />
              Add habit
            </button>
          </div>
        </section>
      )}

      <section className="stats-grid">
        {statCards.map((card, index) => (
          <StatCard key={card.label} {...card} icon={icons[index]} delay={index * 80} />
        ))}
      </section>

      <section className="content-grid content-grid--analytics">
        <div className="panel panel--tinted chart-panel">
          <div className="panel-header">
            <div>
              <p className="panel-title">Weekly signal map</p>
              <p className="panel-copy">Mood, mental load, recovery, and routine support across the last seven days.</p>
            </div>
            <div className="chart-legend" aria-label="Chart legend">
              <span><i style={{ background: "#8e83ad" }} />Mood</span>
              <span><i style={{ background: "#deab92" }} />Load</span>
              <span><i style={{ background: "#8ab39a" }} />Recovery</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={310}>
            <ComposedChart data={weeklyData} margin={{ top: 18, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="recoveryGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#8ab39a" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#8ab39a" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(126, 145, 131, 0.16)" />
              <XAxis dataKey="day" stroke="#7a897f" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="mood" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#7a897f" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="score" orientation="right" domain={[0, 100]} hide />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.28)" }} />
              <Bar
                yAxisId="score"
                dataKey="load"
                name="Mental load"
                barSize={18}
                radius={[10, 10, 4, 4]}
                fill="#deab92"
                fillOpacity={0.54}
                isAnimationActive
                animationDuration={900}
              />
              <Area
                yAxisId="score"
                type="monotone"
                dataKey="recovery"
                name="Recovery"
                stroke="#8ab39a"
                fill="url(#recoveryGradient)"
                strokeWidth={3}
                connectNulls
                isAnimationActive
                animationDuration={1000}
              />
              <Line
                yAxisId="mood"
                type="monotone"
                dataKey="mood"
                name="Mood"
                stroke="#8e83ad"
                strokeWidth={4}
                dot={{ r: 5, fill: "#fffdf9", stroke: "#8e83ad", strokeWidth: 2 }}
                activeDot={{ r: 7 }}
                connectNulls
                isAnimationActive
                animationDuration={1100}
              />
              <Line
                yAxisId="score"
                type="monotone"
                dataKey="habits"
                name="Routine support"
                stroke="#6f95aa"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive
                animationDuration={1200}
              />
            </ComposedChart>
          </ResponsiveContainer>
          <div className="chart-footnotes">
            <span><Gauge size={16} />Load falls when support factors rise.</span>
            <span><Zap size={16} />Recovery blends mood and routines.</span>
          </div>
        </div>

        <div className="panel prediction-panel">
          <div className="panel-header">
            <div>
              <p className="panel-title">AI predictions</p>
              <p className="panel-copy">Actionable signals based on your recent patterns.</p>
            </div>
          </div>
          <div className="focus-meter">
            <ResponsiveContainer width="100%" height={142}>
              <RadialBarChart
                cx="50%"
                cy="72%"
                innerRadius="78%"
                outerRadius="100%"
                barSize={14}
                data={focusGaugeData}
                startAngle={180}
                endAngle={0}
              >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar background={{ fill: "rgba(126, 145, 131, 0.12)" }} dataKey="value" cornerRadius={16} isAnimationActive animationDuration={1000} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="focus-meter__label">
              <strong>{focusScore}%</strong>
              <span>Focus outlook</span>
            </div>
          </div>
          <div className="prediction-list">
            {predictions.map((prediction, index) => (
              <div
                key={prediction.label}
                className="prediction-row prediction-row--animated"
                style={{ "--bar-width": `${prediction.pct}%`, "--row-delay": `${index * 90}ms` }}
              >
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <span style={{ color: "#314239", fontWeight: 600 }}>{prediction.label}</span>
                  <span style={{ color: prediction.color, fontWeight: 700 }}>{prediction.pct}%</span>
                </div>
                <div className="progress progress--animated">
                  <span style={{ background: prediction.color }} />
                </div>
                <p className="panel-copy" style={{ marginTop: 10 }}>
                  {prediction.detail}
                </p>
              </div>
            ))}
            {data.nudge && (
              <div className="ai-nudge">
                <span className="ai-nudge__icon">
                  <Sparkles size={16} />
                </span>
                <div>
                  <p className="panel-title" style={{ fontSize: "0.95rem" }}>AI nudge</p>
                  <p className="panel-copy">{data.nudge}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-footer">
        {footerCards.map((item, index) => (
          <div key={item.label} className="mini-card mini-card--animated" style={{ "--row-delay": `${index * 90}ms` }}>
            <span className="eyebrow">{item.label}</span>
            <p className="mini-card__value">{item.value}</p>
            <p className="panel-copy" style={{ marginTop: 8 }}>
              {item.note}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
