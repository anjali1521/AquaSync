import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import { API_URL } from "../api";

const CALIBRATION_FACTOR = 7.5;

function History() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchHistory = async () => {
      try {
        const response = await fetch(`${API_URL}/api/flow`);

        if (!response.ok) {
          throw new Error("Failed to fetch flow history");
        }

        const result = await response.json();

        if (isMounted) {
          setReadings(Array.isArray(result) ? result : []);
          setError("");
        }
      } catch (err) {
        console.error("History error:", err);

        if (isMounted) {
          setError("Unable to fetch flow history from server.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHistory();
    const interval = setInterval(fetchHistory, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const formatIST = (timestamp) => {
    if (!timestamp) return "Not available";

    return new Date(timestamp).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "medium"
    });
  };

  const shortTime = (timestamp) => {
    if (!timestamp) return "--";

    return new Date(timestamp).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };

  // Sort oldest to newest, then keep only the latest 20.
  const latestReadings = useMemo(() => {
    return [...readings]
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      .slice(-20);
  }, [readings]);

  const newestFirst = [...latestReadings].reverse();

  const chartData = latestReadings.map((reading) => {
    const flowRate = Number(reading.flowRate) || 0;

    return {
      time: shortTime(reading.timestamp),
      flowRate,
      frequency: flowRate * CALIBRATION_FACTOR,
      totalLitres: Number(reading.totalLitres) || 0
    };
  });

  const stats = useMemo(() => {
    if (!latestReadings.length) {
      return {
        average: 0,
        peak: 0,
        latestTotal: 0,
        used: 0,
        onCount: 0,
        offCount: 0
      };
    }

    const flows = latestReadings.map(
      (item) => Number(item.flowRate) || 0
    );

    const firstTotal =
      Number(latestReadings[0].totalLitres) || 0;

    const lastTotal =
      Number(latestReadings[latestReadings.length - 1].totalLitres) || 0;

    const used = Math.max(0, lastTotal - firstTotal);

    return {
      average: flows.reduce((sum, value) => sum + value, 0) / flows.length,
      peak: Math.max(...flows),
      latestTotal: lastTotal,
      used,
      onCount: latestReadings.filter((r) => r.pumpStatus === "ON").length,
      offCount: latestReadings.filter((r) => r.pumpStatus === "OFF").length
    };
  }, [latestReadings]);

  // Detect only actual reported changes between consecutive stored readings.
  const pumpEvents = useMemo(() => {
    const events = [];

    for (let i = 1; i < latestReadings.length; i++) {
      const previous = latestReadings[i - 1].pumpStatus;
      const current = latestReadings[i].pumpStatus;

      if (
        (previous === "ON" || previous === "OFF") &&
        (current === "ON" || current === "OFF") &&
        previous !== current
      ) {
        events.push({
          status: current,
          timestamp: latestReadings[i].timestamp,
          flowRate: Number(latestReadings[i].flowRate) || 0
        });
      }
    }

    return events.reverse();
  }, [latestReadings]);

  const latestReading = latestReadings[latestReadings.length - 1];
  const latestFlow = Number(latestReading?.flowRate) || 0;
  const estimatedFrequency = latestFlow * CALIBRATION_FACTOR;

  const waveDuration = Math.max(
    0.25,
    Math.min(2.5, 7.5 / Math.max(estimatedFrequency, 1))
  );

  const pumpChartData = [
    { name: "Reported ON", value: stats.onCount },
    { name: "Reported OFF", value: stats.offCount }
  ].filter((item) => item.value > 0);

  if (loading) {
    return (
      <main className="history-page">
        <div className="history-loading">
          <div className="history-spinner"></div>
          <h2>Loading water analytics...</h2>
          <p>Retrieving your latest sensor records.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="history-page">
      <header className="history-hero">
        <div>
          <p className="history-eyebrow">AQUASYNC / ANALYTICS</p>
          <h1>Water <span>History</span></h1>
          <p>Understand your water flow, pulse activity and pump events.</p>
        </div>

        <div className="history-record-badge">
          <strong>{latestReadings.length}/20</strong>
          <span>RECENT READINGS</span>
        </div>
      </header>

      {error && <div className="history-error">{error}</div>}

      {latestReadings.length === 0 ? (
        <section className="history-panel history-empty">
          <div>◌</div>
          <h2>No history available yet</h2>
          <p>Connect your ESP8266 and wait for sensor readings to arrive.</p>
        </section>
      ) : (
        <>
          {/* SUMMARY CARDS */}
          <section className="history-stats">
            <div className="history-panel history-stat">
              <span>AVERAGE FLOW</span>
              <strong>{stats.average.toFixed(2)} <small>L/min</small></strong>
              <p>Across the latest {latestReadings.length} readings</p>
            </div>

            <div className="history-panel history-stat">
              <span>PEAK FLOW</span>
              <strong>{stats.peak.toFixed(2)} <small>L/min</small></strong>
              <p>Highest recorded flow rate</p>
            </div>

            <div className="history-panel history-stat">
              <span>WATER USED</span>
              <strong>{stats.used.toFixed(3)} <small>L</small></strong>
              <p>Change across displayed readings</p>
            </div>

            <div className="history-panel history-stat">
              <span>LATEST TOTAL</span>
              <strong>{stats.latestTotal.toFixed(3)} <small>L</small></strong>
              <p>Cumulative sensor volume</p>
            </div>
          </section>

          {/* FLOW CHART */}
          <section className="history-panel history-chart-panel">
            <div className="history-section-heading">
              <div>
                <p className="history-eyebrow">SENSOR PERFORMANCE</p>
                <h2>Water flow trend</h2>
                <p>How your measured flow rate changes over time.</p>
              </div>
              <span className="history-chart-label">L/min</span>
            </div>

            <div className="history-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="historyFlowGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#31BDF5" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#31BDF5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="#243C53" strokeDasharray="4 4" />
                  <XAxis
                    dataKey="time"
                    tick={{ fill: "#91A9BF", fontSize: 10 }}
                    minTickGap={25}
                  />
                  <YAxis
                    tick={{ fill: "#91A9BF", fontSize: 10 }}
                    width={42}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#10243A",
                      border: "1px solid #294760",
                      borderRadius: "10px",
                      color: "#fff"
                    }}
                    labelStyle={{ color: "#9DB8D0" }}
                    formatter={(value) => [`${Number(value).toFixed(2)} L/min`, "Flow rate"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="flowRate"
                    stroke="#31BDF5"
                    strokeWidth={3}
                    fill="url(#historyFlowGradient)"
                    activeDot={{ r: 5, fill: "#fff", stroke: "#31BDF5" }}
                    isAnimationActive
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* FREQUENCY AND PULSE VISUAL */}
          <section className="history-two-columns">
            <div className="history-panel history-chart-panel">
              <div className="history-section-heading">
                <div>
                  <p className="history-eyebrow">SENSOR PULSE ANALYSIS</p>
                  <h2>Estimated frequency</h2>
                  <p>Derived from flow rate × 7.5.</p>
                </div>
              </div>

              <div className="history-frequency-value">
                <strong>{estimatedFrequency.toFixed(2)}</strong>
                <span>Hz</span>
              </div>

              <div className="history-chart history-frequency-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid stroke="#243C53" strokeDasharray="4 4" />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: "#91A9BF", fontSize: 10 }}
                      minTickGap={25}
                    />
                    <YAxis
                      tick={{ fill: "#91A9BF", fontSize: 10 }}
                      width={42}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#10243A",
                        border: "1px solid #294760",
                        borderRadius: "10px",
                        color: "#fff"
                      }}
                      formatter={(value) => [`${Number(value).toFixed(2)} Hz`, "Estimated frequency"]}
                    />
                    <Line
                      type="stepAfter"
                      dataKey="frequency"
                      stroke="#B28BFF"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="history-panel history-wave-panel">
              <div className="history-section-heading">
                <div>
                  <p className="history-eyebrow">PULSE VISUALIZATION</p>
                  <h2>Square-wave signal</h2>
                  <p>Illustrative pulse pattern based on estimated frequency.</p>
                </div>
                <span className="history-wave-live">● LIVE VIEW</span>
              </div>

              <div className="history-wave-display">
                <div className="history-wave-grid"></div>
                <svg
                  viewBox="0 0 320 110"
                  preserveAspectRatio="none"
                  className="history-wave-svg"
                  style={{ "--wave-duration": `${waveDuration}s` }}
                >
                  <path
                    d="M0 82 H20 V25 H60 V82 H100 V25 H140 V82 H180 V25 H220 V82 H260 V25 H300 V82 H320"
                    className="history-square-wave"
                  />
                </svg>
              </div>

              <div className="history-wave-details">
                <div>
                  <span>ESTIMATED FREQUENCY</span>
                  <strong>{estimatedFrequency.toFixed(2)} Hz</strong>
                </div>
                <div>
                  <span>FLOW RATE</span>
                  <strong>{latestFlow.toFixed(2)} L/min</strong>
                </div>
              </div>

              <p className="history-wave-note">
                This is a visual representation. Raw electrical pulse samples are not stored in MongoDB.
              </p>
            </div>
          </section>

          {/* PUMP EVENTS */}
          <section className="history-panel history-events-panel">
            <div className="history-section-heading">
              <div>
                <p className="history-eyebrow">HARDWARE ACTIVITY</p>
                <h2>Pump event timeline</h2>
                <p>Only changes between consecutive reported pump states are shown.</p>
              </div>
              <span className="history-event-count">{pumpEvents.length} EVENTS</span>
            </div>

            {pumpEvents.length === 0 ? (
              <div className="history-no-events">
                <span>◷</span>
                <p>No ON/OFF state changes found in these 20 readings.</p>
                <small>Events appear when the ESP8266 reports a different pump state.</small>
              </div>
            ) : (
              <div className="history-event-list">
                {pumpEvents.map((event, index) => (
                  <div
                    className={`history-event ${event.status === "ON" ? "event-on" : "event-off"}`}
                    key={`${event.timestamp}-${index}`}
                  >
                    <div className="history-event-icon">
                      {event.status === "ON" ? "▶" : "■"}
                    </div>
                    <div className="history-event-info">
                      <strong>Pump turned {event.status}</strong>
                      <span>{formatIST(event.timestamp)}</span>
                    </div>
                    <div className="history-event-flow">
                      {event.flowRate.toFixed(2)} L/min
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* PUMP STATE BREAKDOWN */}
          <section className="history-panel history-breakdown">
            <div className="history-section-heading">
              <div>
                <p className="history-eyebrow">RECENT DEVICE REPORTS</p>
                <h2>Pump state breakdown</h2>
                <p>Distribution of ON/OFF reports in the displayed readings.</p>
              </div>
            </div>

            <div className="history-breakdown-content">
              <div className="history-donut">
                {pumpChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pumpChartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={83}
                        paddingAngle={4}
                        stroke="none"
                      >
                        <Cell fill="#35D69A" />
                        <Cell fill="#71869A" />
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "#10243A",
                          border: "1px solid #294760",
                          borderRadius: "10px",
                          color: "#fff"
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <span className="history-no-pump-data">No state data</span>
                )}
              </div>

              <div className="history-breakdown-legend">
                <div>
                  <i className="history-on-dot"></i>
                  <span>Reported ON</span>
                  <strong>{stats.onCount}</strong>
                </div>
                <div>
                  <i className="history-off-dot"></i>
                  <span>Reported OFF</span>
                  <strong>{stats.offCount}</strong>
                </div>
              </div>
            </div>
          </section>

          {/* RECENT READINGS TABLE */}
          <section className="history-panel history-table-panel">
            <div className="history-section-heading">
              <div>
                <p className="history-eyebrow">LATEST SENSOR RECORDS</p>
                <h2>Recent readings</h2>
                <p>Showing the latest {latestReadings.length} saved records.</p>
              </div>
              <span className="history-record-badge small-badge">
                NEWEST FIRST
              </span>
            </div>

            <div className="history-table-wrap">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>TIME</th>
                    <th>FLOW RATE</th>
                    <th>FREQUENCY*</th>
                    <th>TOTAL VOLUME</th>
                    <th>PUMP</th>
                  </tr>
                </thead>

                <tbody>
                  {newestFirst.map((reading) => {
                    const flow = Number(reading.flowRate) || 0;
                    const status = reading.pumpStatus;

                    return (
                      <tr key={reading._id}>
                        <td>{formatIST(reading.timestamp)}</td>
                        <td><strong>{flow.toFixed(2)} L/min</strong></td>
                        <td>{(flow * CALIBRATION_FACTOR).toFixed(2)} Hz</td>
                        <td>{(Number(reading.totalLitres) || 0).toFixed(3)} L</td>
                        <td>
                          <span className={`history-status ${
                            status === "ON"
                              ? "status-on"
                              : status === "OFF"
                              ? "status-off"
                              : "status-unknown"
                          }`}>
                            {status === "ON" ? "● ON" : status === "OFF" ? "● OFF" : "? UNKNOWN"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="history-table-note">
              *Frequency is estimated from the flow-rate calibration factor. It is not a raw stored pulse count.
            </p>
          </section>
        </>
      )}

      <footer className="history-footer">
        AQUASYNC ANALYTICS <span>Latest 20 records · Auto refresh every 10 seconds</span>
      </footer>
    </main>
  );
}

export default History;
