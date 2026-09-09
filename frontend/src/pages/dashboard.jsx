import { useEffect, useState } from "react";
import Flowcard from "../components/Flowcard";
import PumpStatus from "../components/pumpstatus";

import { API_URL } from "../api";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLatestReading = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/flow/latest`);

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const result = await response.json();

        setData(result);
      } catch (err) {
        console.error("Error fetching latest reading:", err);
        setError("Unable to fetch data from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestReading();
  }, []);

  if (loading) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Monitor your water flow and pump status</p>
        </div>

        <div className="panel">
          <h3>Loading data...</h3>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Monitor your water flow and pump status</p>
        </div>

        <div className="panel">
          <h3>{error}</h3>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1>Dashboard</h1>
        </div>

        <div className="panel">
          <h3>No flow readings available.</h3>
        </div>
      </main>
    );
  }

  const flowStatus = Number(data.flowRate) > 0
    ? "Flow Detected"
    : "No Flow";

  const readingTime = data.timestamp
    ? new Date(data.timestamp).toLocaleString()
    : "Not available";

  return (
    <main className="page-container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Monitor your water flow and pump status</p>
      </div>

      <div className="dashboard-grid">

        {/* Flow Rate */}
        <Flowcard flowRate={data.flowRate} />

        {/* Pump Status */}
        <PumpStatus pumpStatus={data.pumpStatus} />

        {/* Water Flow */}
        <div className="panel">
          <h3>🌊 Water Flow</h3>

          <div className="panel-value">
            {flowStatus}
          </div>

          <p>
            {Number(data.flowRate) > 0
              ? "Water is currently flowing"
              : "No water flow detected"}
          </p>
        </div>

        {/* Device */}
        <div className="panel">
          <h3>📟 Device</h3>

          <div className="panel-value">
            {data.deviceId || "Not available"}
          </div>

          <p>Connected device</p>
        </div>

        {/* Latest Reading */}
        <div className="panel latest-panel">
          <h3>🕐 Latest Reading</h3>

          <div className="panel-value">
            {readingTime}
          </div>

          <p>Latest sensor reading</p>
        </div>

      </div>
    </main>
  );
}

export default Dashboard;