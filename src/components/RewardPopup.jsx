import { Sparkles, Trophy, X } from "lucide-react";

export default function RewardPopup({ open, title, message, points, onClose, actionLabel, onAction }) {
  if (!open) {
    return null;
  }

  return (
    <div className="reward-backdrop" role="presentation">
      <section className="reward-modal" role="dialog" aria-modal="true" aria-labelledby="reward-title">
        <button type="button" className="reward-close" onClick={onClose} aria-label="Close reward">
          <X size={18} />
        </button>
        <div className="reward-badge" aria-hidden="true">
          <Trophy size={34} />
          <span className="reward-badge__spark">
            <Sparkles size={16} />
          </span>
        </div>
        <span className="eyebrow">Reward unlocked</span>
        <h2 id="reward-title" className="reward-title">{title}</h2>
        <p className="panel-copy">{message}</p>
        {points ? <p className="reward-points">{points}</p> : null}
        <div className="reward-actions">
          {actionLabel && onAction ? (
            <button type="button" className="primary-button" onClick={onAction}>
              {actionLabel}
            </button>
          ) : null}
          <button type="button" className="secondary-button" onClick={onClose}>
            Keep going
          </button>
        </div>
      </section>
    </div>
  );
}
