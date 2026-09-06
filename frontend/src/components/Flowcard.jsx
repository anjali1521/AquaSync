function Flowcard({ flowRate }) {
  return (
    <div className="panel">
      <h3>💧 Current Flow Rate</h3>

      <div className="panel-value">
        {flowRate} L/min
      </div>

      <p>Current water flow</p>
    </div>
  );
}

export default Flowcard;