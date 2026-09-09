import { useEffect, useState } from "react";

import { API_URL } from "../api";

function Settings() {
  const [deviceId, setDeviceId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestReading = async () => {
      try {
        const response = await fetch(`${API_URL}/api/flow/latest`);

        if (!response.ok) {
          throw new Error("Failed to fetch device information");
        }

        const data = await response.json();

        setDeviceId(data?.deviceId || "Not available");
      } catch (error) {
        console.error("Error fetching device information:", error);
        setDeviceId("Unable to fetch");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestReading();
  }, []);

  return (
    <main className="page-container">
      <div className="settings-panel">
        <div className="settings-icon">💧</div>

        <h1>AquaSync</h1>

        <p className="project-description">
          Smart Water Flow Monitoring & Pump Management System
        </p>

        <div className="info-box">
          <span>Device ID</span>

          <strong>
            {loading ? "Loading..." : deviceId}
          </strong>
        </div>
      </div>
    </main>
  );
}

export default Settings;