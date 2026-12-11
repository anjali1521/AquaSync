
import "./WaterSystem.css";

function WaterSystem({
  flowRate = 0,
  pumpStatus = "OFF",
  deviceOnline = false,
}) {
  const rate = Math.max(0, Number(flowRate) || 0);
  const hasFlow = deviceOnline && rate > 0;
  const lowFlow = hasFlow && rate <= 1;
  const pumpOn =
    deviceOnline && String(pumpStatus).toUpperCase() === "ON";

  const flowClass = !deviceOnline
    ? "offline"
    : !hasFlow
    ? "no-flow"
    : lowFlow
    ? "low-flow"
    : "normal-flow";

  const statusText = !deviceOnline
    ? "DEVICE OFFLINE"
    : !hasFlow
    ? "NO WATER FLOW"
    : lowFlow
    ? "LOW WATER FLOW"
    : "NORMAL WATER FLOW";

  return (
    <section className={`wsx-system ${flowClass} ${pumpOn ? "pump-running" : "pump-stopped"}`}>
      <div className="wsx-heading">
        <div>
          <span className="wsx-eyebrow">AQUASYNC / LIVE SYSTEM</span>
          <h2>Water Flow Monitoring</h2>
          <p>Real-time water movement from storage to household supply</p>
        </div>

        <div className="wsx-live-status">
          <span className="wsx-status-dot" />
          {deviceOnline ? "SYSTEM ONLINE" : "DEVICE OFFLINE"}
        </div>
      </div>

      <div className="wsx-canvas">
        <svg
          className="wsx-diagram"
          viewBox="0 0 1300 560"
          role="img"
          aria-label="Water tank connected to a flow sensor, pump and house"
        >
          <defs>
            <linearGradient id="wsxTankFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64d9ff" />
              <stop offset="100%" stopColor="#078bd5" />
            </linearGradient>

            <linearGradient id="wsxPumpFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#c8eaff" />
            </linearGradient>

            <clipPath id="wsxTankClip">
              <path d="M76 180 V315 H204 V180 Z" />
            </clipPath>
          </defs>

          {/* Background guide */}
          <path d="M35 485 H1265" className="wsx-ground" />
          <path d="M35 499 H1265" className="wsx-ground-light" />

          {/* SIMPLE OPEN-TOP WATER TANK */}
          <g className="wsx-tank">

            {/* Tank walls and bottom - open at top */}
            <path
              d="M62 165 V330 H218 V165"
              className="wsx-tank-body"
            />

            <g clipPath="url(#wsxTankClip)">
              {/* Water touches the tank sides and bottom */}
              <rect
                x="76"
                y="230"
                width="128"
                height="85"
                fill="url(#wsxTankFill)"
                className="wsx-tank-water"
              />

              <path
                d="M76 230 Q92 220 108 230 T140 230 T172 230 T204 230"
                className="wsx-tank-wave"
              />

              <path
                d="M76 244 Q92 234 108 244 T140 244 T172 244 T204 244"
                className="wsx-tank-wave wsx-wave-second"
              />
            </g>

            <text x="140" y="199" textAnchor="middle" className="wsx-svg-label">
              WATER TANK
            </text>

            <text x="140" y="216" textAnchor="middle" className="wsx-svg-small">
              STORAGE
            </text>

            <text x="140" y="302" textAnchor="middle" className="wsx-tank-water-label">
              WATER
            </text>
          </g>

          {/* PIPE BODY: TANK TO SENSOR - 230 UNITS */}
          <path d="M218 290 H448" className="wsx-pipe" />
          <path d="M218 290 H448" className="wsx-pipe-inner" />

          {/* PIPE BODY: SENSOR TO PUMP - 230 UNITS HORIZONTAL */}
          <path d="M598 290 H828 V350" className="wsx-pipe" />
          <path d="M598 290 H828 V350" className="wsx-pipe-inner" />

          {/* PIPE BODY: PUMP TO HOUSE - 230 UNITS */}
          <path d="M898 405 H1128" className="wsx-pipe" />
          <path d="M898 405 H1128" className="wsx-pipe-inner" />

          {/* WATER BEFORE SENSOR */}
          <path
            d="M218 290 H448"
            className="wsx-water-upstream"
          />

          {/* FLOW SENSOR */}
          <g className="wsx-sensor">
            <rect
              x="448"
              y="245"
              width="150"
              height="90"
              rx="15"
              className="wsx-sensor-body"
            />

            {/* Sensor water fill */}
            <path
              d="M458 290 H588"
              className="wsx-sensor-water-fill"
            />

            {/* Smooth moving pulse */}
            <path
              d="M458 290 H588"
              className="wsx-sensor-water-pulse"
            />

            <circle cx="523" cy="290" r="25" className="wsx-turbine-ring" />

            <g className="wsx-turbine">
              <path
                d="M523 269 L530 284 L545 290 L530 296 L523 311 L516 296 L501 290 L516 284 Z"
                className="wsx-turbine-blade"
              />
            </g>

            <circle cx="523" cy="290" r="5" className="wsx-turbine-center" />

            <text x="523" y="225" textAnchor="middle" className="wsx-svg-label">
              FLOW SENSOR
            </text>

            <text x="523" y="365" textAnchor="middle" className="wsx-svg-small">
              YF-S201
            </text>
          </g>

          {/* LIVE FLOW READING */}
          <g>
            <rect x="458" y="80" width="130" height="65" rx="13" className="wsx-reading-card" />

            <text x="523" y="103" textAnchor="middle" className="wsx-reading-unit">
              LIVE FLOW RATE
            </text>

            <text x="523" y="130" textAnchor="middle" className="wsx-reading-number">
              {rate.toFixed(2)}
              <tspan className="wsx-reading-unit"> L/min</tspan>
            </text>
          </g>

          {/* WATER FROM SENSOR DOWN TO PUMP */}
          <path
            d="M598 290 H828 V350"
            className="wsx-water-to-pump"
          />

          {/* PUMP */}
          <g className="wsx-pump">
            <text x="828" y="325" textAnchor="middle" className="wsx-svg-label">
              WATER PUMP
            </text>

            <rect
              x="758"
              y="350"
              width="140"
              height="110"
              rx="19"
              className={`wsx-pump-body ${pumpOn ? "wsx-pump-active" : "wsx-pump-blocked"}`}
            />

            <circle cx="828" cy="405" r="36" className="wsx-impeller-ring" />

            <g className={`wsx-impeller ${pumpOn ? "running" : ""}`}>
              <path
                d="M828 376 L837 396 L857 405 L837 414 L828 434 L819 414 L799 405 L819 396 Z"
                className="wsx-impeller-blade"
              />
            </g>

            <circle cx="828" cy="405" r="6" className="wsx-impeller-center" />

            <text x="828" y="478" textAnchor="middle" className="wsx-svg-small">
              MOTOR CONTROL
            </text>
          </g>

          {/* PUMP STATUS */}
          <g>
            <rect
              x="763"
              y="505"
              width="130"
              height="35"
              rx="10"
              className={pumpOn ? "wsx-pump-on" : "wsx-pump-off"}
            />

            <circle
              cx="783"
              cy="522"
              r="5"
              className={pumpOn ? "wsx-status-green" : "wsx-status-red"}
            />

            <text x="833" y="526" textAnchor="middle" className="wsx-pump-status-text">
              PUMP {pumpOn ? "ON" : "OFF"}
            </text>
          </g>

          {/* WATER AFTER PUMP - ONLY WHEN ON */}
          <path
            d="M898 405 H1128"
            className="wsx-water-after-pump"
          />

          {/* HOUSE */}
          <g className="wsx-house">
            <path
              d="M1128 350 L1188 300 L1248 350 V455 H1128 Z"
              className="wsx-house-body"
            />

            <rect x="1173" y="395" width="30" height="60" rx="3" className="wsx-house-door" />
            <rect x="1143" y="365" width="19" height="19" className="wsx-house-window" />
            <rect x="1213" y="365" width="19" height="19" className="wsx-house-window" />

            <text x="1188" y="280" textAnchor="middle" className="wsx-svg-label">
              HOUSE
            </text>

            <text x="1188" y="478" textAnchor="middle" className="wsx-svg-small">
              WATER SUPPLY
            </text>
          </g>
        </svg>
      </div>

      {/* LEGEND */}
      <div className="wsx-bottom">
        <div className="wsx-bottom-legend">
          <div className="wsx-bottom-item">
            <span className="wsx-key wsx-key-blue" />
            Normal water flow
          </div>

          <div className="wsx-bottom-item">
            <span className="wsx-key wsx-key-yellow" />
            Low flow (≤ 1 L/min)
          </div>

          <div className="wsx-bottom-item">
            <span className="wsx-key wsx-key-red" />
            Pump OFF / blocked
          </div>
        </div>

        <div className="wsx-bottom-status">
          <span className="wsx-bottom-status-dot" />
          {statusText}
        </div>
      </div>
    </section>
  );
}

export default WaterSystem;
