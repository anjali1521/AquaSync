import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">AquaSync</div>

      <div className="navbar-links">
        <Link to="/">Dashboard</Link>
        <Link to="/monitoring">Live Monitoring</Link>
        <Link to="/history">History</Link>
        <Link to="/settings">Settings</Link>
      </div>
    </nav>
  );
}

export default Navbar;