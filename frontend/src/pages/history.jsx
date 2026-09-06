import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { API_URL } from "../api";

function History() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/flow`);

        if (!response.ok) {
          throw new Error("Failed to fetch flow history");
        }

        const data = await response.json();

        setReadings(data);
      } catch (err) {
        console.error("Error fetching flow history:", err);
        setError("Unable to fetch flow history from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Prepare the REAL API data for the graph
  const chartData = readings
    .slice()
    .reverse()
    .map((reading) => ({
      time: reading.timestamp
        ? new Date(reading.timestamp).toLocaleTimeString()
        : "N/A",
      flowRate: Number(reading.flowRate) || 0,
    }));

  if (loading) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1>History</h1>
          <p>View previous water flow readings</p>
        </div>

        <div className="history-panel">
          <h3>Loading readings...</h3>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-container">
        <div className="page-header">
          <h1>History</h1>
          <p>View previous water flow readings</p>
        </div>

        <div className="history-panel">
          <h3>{error}</h3>
        </div>
      </main>
    );
  }

  return (
    <main className="page-container">
      <div className="page-header">
        <h1>History</h1>
        <p>View previous water flow readings</p>
      </div>

      {/* Flow Graph */}
      <div className="history-panel">
        <h2>Flow Rate History</h2>

        {chartData.length === 0 ? (
          <p>No flow readings available for the graph.</p>
        ) : (
          <div style={{ width: "100%", height: "350px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="time"
                  label={{
                    value: "Time",
                    position: "insideBottom",
                    offset: -5,
                  }}
                />

                <YAxis
                  label={{
                    value: "Flow Rate (L/min)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="flowRate"
                  name="Flow Rate"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* History Table */}
      <div className="history-panel">
        <h2>Flow Readings</h2>

        {readings.length === 0 ? (
          <p>No flow readings available.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Flow Rate</th>
                  <th>Pump Status</th>
                  <th>Timestamp</th>
                  <th>Device ID</th>
                </tr>
              </thead>

              <tbody>
                {readings.map((reading) => (
                  <tr key={reading._id}>
                    <td>{reading.flowRate} L/min</td>

                    <td>
                      {reading.pumpStatus === "ON"
                        ? "Pump Running"
                        : "Pump Stopped"}
                    </td>

                    <td>
                      {reading.timestamp
                        ? new Date(reading.timestamp).toLocaleString()
                        : "Not available"}
                    </td>

                    <td>{reading.deviceId || "Not available"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default History;