
function PumpStatus({ pumpStatus }) {
  const isRunning = pumpStatus === "ON";

  return (
    <div className="panel">
      <h3>⚙️ Pump Status</h3>

      <div
        className="panel-value"
        style={{
          color: isRunning ? "#16a34a" : "#dc2626"
        }}
      >
        {isRunning ? "Pump Running" : "Pump Stopped"}
      </div>

      <p>
        Status: {isRunning ? "ON" : "OFF"}
      </p>
    </div>
  );
}

export default PumpStatus;