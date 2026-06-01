import { Link } from 'react-router-dom'
import './Navbar.css'

function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon">🖥️</span>
          <span className="navbar-logo-text">Homelab Manager</span>
        </Link>
      </div>
      
      <div className="navbar-user">
        <span className="navbar-username">
          <span className="navbar-user-icon">👤</span>
          {user?.username}
        </span>
        <button className="navbar-logout" onClick={onLogout}>
          <span className="navbar-logout-icon">🔒</span>
          Logout
        </button>
      </div>
    </header>
  )
}

export default Navbar
