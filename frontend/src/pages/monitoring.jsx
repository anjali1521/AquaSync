
import { useEffect, useState } from "react";
import WaterSystem from "../components/WaterSystem";
import { API_URL } from "../api";
import "./monitoring.css";

function Monitoring() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pumpLoading, setPumpLoading] = useState(false);
  const [lastCommand, setLastCommand] = useState("");
  const [pumpMessage, setPumpMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchLatest = async () => {
      try {
        const response = await fetch(`${API_URL}/api/flow/latest`);

        if (!response.ok) {
          throw new Error("Unable to fetch sensor data");
        }

        const result = await response.json();

        if (active) {
          setData(result || null);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError("Backend connection unavailable.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLatest();

    const timer = setInterval(fetchLatest, 1000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const flowRate = Number(data?.flowRate) || 0;
  const totalLitres = Number(data?.totalLitres) || 0;

  const readingDate = data?.timestamp
    ? new Date(data.timestamp)
    : null;

  const validDate =
    readingDate && !isNaN(readingDate.getTime());

  const secondsSinceUpdate = validDate
    ? Math.max(
        0,
        Math.floor((Date.now() - readingDate.getTime()) / 1000)
      )
    : null;

  const deviceOnline =
    validDate && secondsSinceUpdate <= 15;

  const pumpStatus = deviceOnline
    ? data?.pumpStatus === "ON" || data?.pumpStatus === "OFF"
      ? data.pumpStatus
      : "UNKNOWN"
    : "UNKNOWN";

  const flowStatus = !deviceOnline
    ? "DEVICE OFFLINE"
    : flowRate > 1
    ? "NORMAL FLOW"
    : flowRate > 0
    ? "LOW FLOW"
    : "NO FLOW";

  const controlPump = async (status) => {
    if (!deviceOnline || pumpLoading) return;

    setPumpLoading(true);
    setPumpMessage("");

    try {
      const response = await fetch(`${API_URL}/api/flow/pump`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Pump command failed");
      }

      setLastCommand(status);
      setPumpMessage(
        `${status} command sent. Waiting for ESP8266 confirmation.`
      );
    } catch (err) {
      setPumpMessage(
        err.message || "Unable to send pump command."
      );
    } finally {
      setPumpLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="monitor-page">
        <div className="monitor-loading">
          <div className="monitor-spinner"></div>
          <h2>Connecting to AquaSync</h2>
          <p>Preparing live monitoring system...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="monitor-page">

      {/* PAGE HEADER */}
      <header className="monitor-header">
        <div>
          <p className="monitor-eyebrow">AQUASYNC CONTROL CENTER</p>
          <h1>Live Monitoring</h1>
          <p>Real-time water flow and pump management.</p>
        </div>

        <div className={`monitor-online ${deviceOnline ? "online" : "offline"}`}>
          <span></span>
          {deviceOnline ? "SYSTEM ONLINE" : "DEVICE OFFLINE"}
        </div>
      </header>

      {error && (
        <div className="monitor-error">{error}</div>
      )}

      {/* LIVE READINGS */}
      <section className="monitor-stats">

        <div className="monitor-stat">
          <span>LIVE FLOW RATE</span>
          <strong>
            {flowRate.toFixed(2)}
            <small> L/min</small>
          </strong>
          <p>{flowStatus}</p>
        </div>

        <div className="monitor-stat">
          <span>TOTAL WATER USED</span>
          <strong>
            {totalLitres.toFixed(3)}
            <small> L</small>
          </strong>
          <p>Cumulative measured volume</p>
        </div>

        <div className="monitor-stat">
          <span>PUMP STATUS</span>
          <strong className={
            pumpStatus === "ON"
              ? "monitor-green"
              : pumpStatus === "OFF"
              ? "monitor-grey"
              : "monitor-yellow"
          }>
            {pumpStatus}
          </strong>
          <p>ESP8266 reported state</p>
        </div>

        <div className="monitor-stat">
          <span>SENSOR STATUS</span>
          <strong className={deviceOnline ? "monitor-green" : "monitor-red"}>
            {deviceOnline ? "ACTIVE" : "OFFLINE"}
          </strong>
          <p>YF-S201 flow sensor</p>
        </div>

      </section>

      {/* LIVE WATER SYSTEM DIAGRAM */}
      <section className="monitor-scene-panel">

        <div className="monitor-scene-heading">
          <div>
            <p className="monitor-eyebrow">LIVE SYSTEM VISUALIZATION</p>
            <h2>Water Pipeline Overview</h2>
            <p>
              Follow the water movement through your connected system.
            </p>
          </div>

          <div className={`monitor-flow-label ${
            flowStatus === "NORMAL FLOW"
              ? "flow-normal"
              : flowStatus === "LOW FLOW"
              ? "flow-low"
              : "flow-none"
          }`}>
            <span></span>
            {flowStatus}
          </div>
        </div>

        <div className="monitor-scene">
          <WaterSystem
            flowRate={flowRate}
            pumpStatus={pumpStatus}
            deviceOnline={deviceOnline}
          />
        </div>

        <div className="monitor-legend">
          <div>
            <span className="legend-dot legend-blue"></span>
            Normal water flow
          </div>
          <div>
            <span className="legend-dot legend-yellow"></span>
            Low water flow
          </div>
          <div>
            <span className="legend-dot legend-grey"></span>
            No water movement
          </div>
        </div>

      </section>

      {/* PUMP CONTROL */}
      <section className="monitor-control-panel">

        <div className="monitor-control-info">
          <p className="monitor-eyebrow">REMOTE HARDWARE CONTROL</p>
          <h2>Pump Management</h2>
          <p>
            Control your connected pump through the ESP8266
            and HiveMQ communication system.
          </p>

          <div className="monitor-confirmed">
            <span>Confirmed pump state</span>
            <strong>{pumpStatus}</strong>
          </div>

          {lastCommand && (
            <div className="monitor-confirmed">
              <span>Last command sent</span>
              <strong>{lastCommand}</strong>
            </div>
          )}
        </div>

        <div className="monitor-control-actions">

          <button
            className="monitor-button button-start"
            onClick={() => controlPump("ON")}
            disabled={
              !deviceOnline ||
              pumpLoading ||
              pumpStatus === "ON"
            }
          >
            {pumpLoading ? "Sending..." : "⏻  Turn Pump ON"}
          </button>

          <button
            className="monitor-button button-stop"
            onClick={() => controlPump("OFF")}
            disabled={
              !deviceOnline ||
              pumpLoading ||
              pumpStatus === "OFF"
            }
          >
            {pumpLoading ? "Sending..." : "■  Turn Pump OFF"}
          </button>

          {!deviceOnline && (
            <p className="monitor-warning">
              Pump controls are locked until the ESP8266 reconnects.
            </p>
          )}

          {pumpMessage && (
            <p className="monitor-command-message">
              {pumpMessage}
            </p>
          )}

        </div>
      </section>

      {/* SENSOR INFORMATION */}
      <section className="monitor-info-panel">
        <div>
          <span>Controller</span>
          <strong>ESP8266 NodeMCU</strong>
        </div>
        <div>
          <span>Flow Sensor</span>
          <strong>YF-S201</strong>
        </div>
        <div>
          <span>Communication</span>
          <strong>HiveMQ MQTT</strong>
        </div>
        <div>
          <span>Database</span>
          <strong>MongoDB Atlas</strong>
        </div>
        <div>
          <span>Last Update</span>
          <strong>
            {secondsSinceUpdate === null
              ? "--"
              : secondsSinceUpdate === 0
              ? "Just now"
              : `${secondsSinceUpdate}s ago`}
          </strong>
        </div>
      </section>

      <footer className="monitor-footer">
        AQUASYNC · REAL-TIME WATER MONITORING
      </footer>

    </main>
  );
}

export default Monitoring;
