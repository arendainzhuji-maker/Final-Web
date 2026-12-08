export default function PostcardShowcase() {
  return (
    <div
      className="lsm-postcard-stage"
      aria-label="Illustrative Last Stop Mail postcard designs"
    >
      <div className="lsm-postcard lsm-card-left">
        <div className="lsm-card-eyebrow">
          YOUR NEIGHBOURHOOD
        </div>

        <div className="lsm-card-heading">
          Good things<br />
          grow locally.
        </div>

        <div className="lsm-paper-pattern" />
      </div>

      <div className="lsm-postcard lsm-card-centre">
        <div className="lsm-guide-title">
          Your Local Business Guide
        </div>

        <div className="lsm-ad-grid">
          {[
            ["HOME SERVICES", "Discover local"],
            ["SHOP LOCAL", "Community"],
            ["YOUR HOME", "Local experts"],
            ["LIVE WELL", "Wellness"],
            ["LOCAL OFFERS", "Explore more"],
            ["SUPPORT LOCAL", "Your area"],
          ].map(([title, subtitle], index) => (
            <div
              className={`lsm-ad lsm-ad-${index + 1}`}
              key={title}
            >
              <strong>{title}</strong>
              <span>{subtitle}</span>
            </div>
          ))}
        </div>

        <div className="lsm-guide-footer">
          LAST STOP MAIL · COMMUNITY EDITION
        </div>
      </div>

      <div className="lsm-postcard lsm-card-right">
        <div className="lsm-card-eyebrow">
          LAST STOP MAIL
        </div>

        <div className="lsm-card-heading">
          Local people.<br />
          Local impact.
        </div>

        <div className="lsm-card-footer">
          DESIGN · PRINT · DELIVER
        </div>
      </div>
    </div>
  );
}
