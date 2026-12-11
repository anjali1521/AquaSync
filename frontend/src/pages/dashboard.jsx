
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import { API_URL } from "../api";

function Dashboard() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchLatest = async () => {
      try {
        const response = await fetch(`${API_URL}/api/flow/latest`);
        if (!response.ok) throw new Error("Latest reading unavailable");

        const result = await response.json();

        if (active) {
          setData(result || null);
          setError("");
        }
      } catch (err) {
        if (active) setError("Backend connection unavailable.");
      } finally {
        if (active) setLoading(false);
      }
    };

    const fetchHistory = async () => {
      try {
        const response = await fetch(`${API_URL}/api/flow`);
        if (!response.ok) throw new Error("History unavailable");

        const result = await response.json();

        if (active && Array.isArray(result)) {
          setHistory(
            [...result].reverse().map((item) => ({
              ...item,
              flowRate: Number(item.flowRate) || 0,
              time: item.timestamp
                ? new Date(item.timestamp).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit"
                  })
                : "--"
            }))
          );
        }
      } catch (err) {
        console.error("Chart history error:", err);
      }
    };

    fetchLatest();
    fetchHistory();

    const latestTimer = setInterval(fetchLatest, 1000);
    const historyTimer = setInterval(fetchHistory, 5000);

    return () => {
      active = false;
      clearInterval(latestTimer);
      clearInterval(historyTimer);
    };
  }, []);

  const flowRate = Number(data?.flowRate) || 0;
  const totalLitres = Number(data?.totalLitres) || 0;

  const readingDate = data?.timestamp ? new Date(data.timestamp) : null;
  const validDate = readingDate && !isNaN(readingDate.getTime());

  const secondsSinceUpdate = validDate
    ? Math.max(0, Math.floor((Date.now() - readingDate.getTime()) / 1000))
    : null;

  const deviceOnline = validDate && secondsSinceUpdate <= 15;

  const confirmedPumpStatus = deviceOnline
    ? data?.pumpStatus === "ON" || data?.pumpStatus === "OFF"
      ? data.pumpStatus
      : "UNKNOWN"
    : "UNKNOWN";

  const flowActive = deviceOnline && flowRate > 0;

  const flowPercentage = Math.min((flowRate / 30) * 100, 100);
  const gaugeCircumference = 2 * Math.PI * 75;
  const gaugeOffset =
    gaugeCircumference - (flowPercentage / 100) * gaugeCircumference;

  const readingTime = validDate
    ? readingDate.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "medium"
      })
    : "No reading yet";

  if (loading) {
    return (
      <main className="aq-page">
        <div className="aq-loading">
          <div className="aq-loader"></div>
          <h2>Connecting to AquaSync</h2>
          <p>Establishing your live water monitoring dashboard...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="aq-page">
      <div className="aq-background-glow"></div>

      <header className="aq-header">
        <div className="aq-brand">
          <div className="aq-brand-icon">A</div>
          <div>
            <h1>AquaSync</h1>
            <p>SMART WATER INTELLIGENCE</p>
          </div>
        </div>

        <div className={`aq-connection ${deviceOnline ? "connected" : "disconnected"}`}>
          <span className="aq-connection-dot"></span>
          {deviceOnline ? "SYSTEM ONLINE" : "DEVICE OFFLINE"}
        </div>
      </header>

      {error && <div className="aq-error">{error}</div>}

      <section className="aq-welcome">
        <div>
          <p className="aq-eyebrow">WATER MANAGEMENT CENTER</p>
          <h2>Your water. <span>Under control.</span></h2>
          <p>Track your water consumption and monitor your system performance.</p>
        </div>

        <div className="aq-date">
          <span>LAST SENSOR UPDATE</span>
          <strong>
            {secondsSinceUpdate === null
              ? "--"
              : secondsSinceUpdate === 0
              ? "Just now"
              : `${secondsSinceUpdate}s ago`}
          </strong>
          <small>{readingTime}</small>
        </div>
      </section>

      {!data && (
        <div className="aq-panel aq-no-data">
          <h3>Waiting for your first sensor reading</h3>
          <p>Connect the ESP8266 and start sending water-flow data.</p>
        </div>
      )}

      {data && (
        <>
          {/* TOP METRICS */}
          <section className="aq-metrics">
            <div className="aq-panel aq-metric">
              <div className="aq-metric-heading">
                <span>LIVE FLOW RATE</span>
                <span className="aq-icon">〰</span>
              </div>
              <strong>{flowRate.toFixed(2)} <small>L/min</small></strong>
              <p className={flowActive ? "aq-good" : "aq-muted"}>
                {flowActive ? "● Water flowing" : "● No flow detected"}
              </p>
            </div>

            <div className="aq-panel aq-metric">
              <div className="aq-metric-heading">
                <span>TOTAL WATER</span>
                <span className="aq-icon">◉</span>
              </div>
              <strong>{totalLitres.toFixed(3)} <small>L</small></strong>
              <p className="aq-muted">Cumulative measured volume</p>
            </div>

            <div className="aq-panel aq-metric">
              <div className="aq-metric-heading">
                <span>PUMP STATE</span>
                <span className="aq-icon">⚙</span>
              </div>
              <strong
                className={
                  confirmedPumpStatus === "ON"
                    ? "aq-good"
                    : confirmedPumpStatus === "OFF"
                    ? "aq-muted"
                    : "aq-warning"
                }
              >
                {confirmedPumpStatus}
              </strong>
              <p className="aq-muted">
                {deviceOnline ? "Reported by ESP8266" : "Awaiting device confirmation"}
              </p>
            </div>

            <div className="aq-panel aq-metric">
              <div className="aq-metric-heading">
                <span>DEVICE</span>
                <span className="aq-icon">⌁</span>
              </div>
              <strong className={deviceOnline ? "aq-good" : "aq-danger"}>
                {deviceOnline ? "ONLINE" : "OFFLINE"}
              </strong>
              <p className="aq-muted">{data.deviceId || "ESP8266 device"}</p>
            </div>
          </section>

          {/* FLOW GAUGE AND CHART */}
          <section className="aq-main-grid">
            <div className="aq-panel aq-gauge-panel">
              <div className="aq-section-title">
                <div>
                  <h3>Flow performance</h3>
                  <p>Live sensor measurement</p>
                </div>
                <span className="aq-live-tag">LIVE</span>
              </div>

              <div className="aq-gauge">
                <svg viewBox="0 0 180 180">
                  <circle
                    cx="90"
                    cy="90"
                    r="75"
                    className="aq-gauge-track"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="75"
                    className={`aq-gauge-value ${flowActive ? "gauge-active" : ""}`}
                    strokeDasharray={gaugeCircumference}
                    strokeDashoffset={gaugeOffset}
                  />
                </svg>

                <div className="aq-gauge-center">
                  <strong>{flowRate.toFixed(2)}</strong>
                  <span>L/min</span>
                  <small>FLOW RATE</small>
                </div>
              </div>

              <div className="aq-gauge-scale">
                <span>0 L/min</span>
                <span>30 L/min</span>
              </div>

              <p className="aq-gauge-note">
                {flowActive
                  ? "Flow detected by the YF-S201 sensor"
                  : "Waiting for measurable water flow"}
              </p>
            </div>

            <div className="aq-panel aq-chart-panel">
              <div className="aq-section-title">
                <div>
                  <h3>Water flow trend</h3>
                  <p>Recent sensor readings</p>
                </div>
                <span className="aq-chart-unit">L/min</span>
              </div>

              {history.length > 1 ? (
                <div className="aq-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history}>
                      <defs>
                        <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#28B9F5" stopOpacity={0.38} />
                          <stop offset="95%" stopColor="#28B9F5" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid stroke="#243D56" strokeDasharray="3 3" />

                      <XAxis
                        dataKey="time"
                        tick={{ fill: "#8DA5BC", fontSize: 10 }}
                        minTickGap={25}
                      />

                      <YAxis
                        tick={{ fill: "#8DA5BC", fontSize: 10 }}
                        width={40}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#10243A",
                          border: "1px solid #294760",
                          borderRadius: "10px",
                          color: "#fff"
                        }}
                        labelStyle={{ color: "#9CB6CC" }}
                      />

                      <Area
                        type="monotone"
                        dataKey="flowRate"
                        stroke="#28B9F5"
                        strokeWidth={2.5}
                        fill="url(#flowGradient)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="aq-chart-empty">
                  <span>〰</span>
                  <p>Collecting readings for your flow chart...</p>
                </div>
              )}

              <p className="aq-chart-footer">
                Chart refreshes every 5 seconds from saved readings.
              </p>
            </div>
          </section>

          {/* SYSTEM DIAGNOSTICS */}
          <section className="aq-panel aq-device-panel">
            <div className="aq-section-title">
              <div>
                <h3>System diagnostics</h3>
                <p>Communication and hardware information</p>
              </div>
            </div>

            <div className="aq-diagnostics">
              <div><span>Device ID</span><strong>{data.deviceId || "Unknown"}</strong></div>
              <div><span>Controller</span><strong>ESP8266 NodeMCU</strong></div>
              <div><span>Flow sensor</span><strong>YF-S201</strong></div>
              <div><span>Messaging</span><strong>HiveMQ MQTT</strong></div>
              <div><span>Database</span><strong>MongoDB Atlas</strong></div>
              <div><span>Last reading</span><strong>{readingTime}</strong></div>
            </div>
          </section>
        </>
      )}

      <footer className="aq-footer">
        AQUASYNC · SMART WATER MONITORING
        <span>Live dashboard refresh: 1s · Sensor storage: 5s</span>
      </footer>
    </main>
  );
}

export default Dashboard;
