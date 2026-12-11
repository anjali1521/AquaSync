
function Flowcard({ flowRate }) {
  const value = Number(flowRate) || 0;

  return (
    <div className="panel">
      <h3>💧 Current Flow Rate</h3>

      <div className="panel-value">
        {value.toFixed(2)} <span>L/min</span>
      </div>

      <p>
        {value > 0
          ? "Water is flowing through the sensor"
          : "No flow detected"}
      </p>
    </div>
  );
}

export default Flowcard;