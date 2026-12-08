/** Illustrative neighbourhood map — not real delivery records or live mapping. */
export function DeliveryMapShowcase() {
  return (
    <div className="dl-map-wrap">
      <div className="dl-map" aria-hidden="true">
        <svg className="dl-map-svg" viewBox="0 0 640 480" role="img">
          <defs>
            <pattern id="dl-blocks" width="64" height="48" patternUnits="userSpaceOnUse">
              <rect x="6" y="6" width="40" height="28" rx="3" fill="#c5d4c0" />
              <rect x="10" y="10" width="12" height="8" rx="1" fill="#dfe7da" opacity="0.7" />
              <rect x="26" y="10" width="12" height="8" rx="1" fill="#dfe7da" opacity="0.55" />
            </pattern>
            <linearGradient id="dl-arterial" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e8dfcf" />
              <stop offset="100%" stopColor="#ddd2bf" />
            </linearGradient>
          </defs>

          <rect width="640" height="480" fill="#f3efe6" rx="28" />
          <rect x="24" y="24" width="592" height="432" fill="url(#dl-blocks)" rx="18" />

          {/* Streets */}
          <g stroke="#f7f4ec" strokeWidth="10" fill="none" strokeLinecap="round">
            <path d="M24 120 H616" />
            <path d="M24 216 H616" />
            <path d="M24 312 H616" />
            <path d="M24 400 H616" />
            <path d="M120 24 V456" />
            <path d="M248 24 V456" />
            <path d="M376 24 V456" />
            <path d="M504 24 V456" />
          </g>

          {/* Arterial bands */}
          <path
            d="M40 360 C160 300, 220 420, 340 340 S520 260, 600 300"
            fill="none"
            stroke="url(#dl-arterial)"
            strokeWidth="28"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M80 80 C200 140, 280 40, 400 110 S540 180, 600 120"
            fill="none"
            stroke="url(#dl-arterial)"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Animated dashed route */}
          <path
            className="dl-map-route"
            d="M168 360 L168 270 L300 270 L300 188 L420 188 L420 250 L520 250 L520 160"
            fill="none"
            stroke="#173d2b"
            strokeWidth="3"
            strokeDasharray="8 10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Pins */}
          {[
            [168, 360],
            [300, 270],
            [300, 188],
            [420, 250],
            [520, 160],
          ].map(([x, y], index) => (
            <g key={index} transform={`translate(${x} ${y})`}>
              <g className={`dl-map-pin dl-map-pin-${index + 1}`}>
                <path
                  d="M0 -22 C-11 -22 -18 -14 -18 -4 C-18 8 0 22 0 22 C0 22 18 8 18 -4 C18 -14 11 -22 0 -22Z"
                  fill="#255b39"
                />
                <circle cx="0" cy="-6" r="6" fill="#f7f4ec" />
              </g>
            </g>
          ))}
        </svg>

        <div className="dl-map-tag dl-map-tag-gps">
          <span className="dl-map-tag-dot" />
          <div>
            <p>GPS Route Tracking</p>
            <span>Where available</span>
          </div>
        </div>

        <div className="dl-map-tag dl-map-tag-target">
          <span className="dl-map-tag-check" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M4.5 8.2 7 10.5 11.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <p>Targeted neighbourhoods</p>
            <span>Planned delivery coverage</span>
          </div>
        </div>
      </div>

      <p className="dl-map-caption">
        <span>Neighbourhood Targeting</span>
        <span aria-hidden="true">·</span>
        <span>Planned Routes</span>
        <span aria-hidden="true">·</span>
        <span>Delivery Reporting</span>
      </p>
    </div>
  );
}
