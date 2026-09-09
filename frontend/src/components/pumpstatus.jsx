function PumpStatus({ pumpStatus }) {
  const isRunning = pumpStatus === "ON";

  return (
    <div className="panel">
      <h3>⚙️ Pump Status</h3>

      <div className="panel-value">
        {isRunning ? "Pump Running" : "Pump Stopped"}
      </div>

      <p>Status: {pumpStatus}</p>
    </div>
  );
}

export default PumpStatus;