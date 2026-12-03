import Logo from "../assets/thespianLogo.png";
import { NavLink, useNavigate } from "react-router-dom";
import { getCurrentUser, logout, isAuthenticated } from "../services/authService";
import { useEffect, useState } from "react";

export default function Sidebar(props) {
  const navItems = props.navItems;
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (isAuthenticated()) {
      getCurrentUser().then(setUser).catch(() => setUser(null));
    }
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/signIn");
  };

  return (
    <aside className="side-bar-container">
      <div className="sidebar-brand">
        <img src={Logo} alt="Thespian Track Logo" />
        <h1>
          <b>THESPIAN</b> TRACK
        </h1>
      </div>

      <h3 className="sidebar-heading">MY WORKSPACE</h3>

      <nav>
        <ul className="sidebar-nav">
          {navItems.map((navItem) => (
            <li key={navItem.path}>
              <NavLink
                to={navItem.path}
                end={navItem.path === "/dashboard"}
                className={({ isActive }) =>
                  isActive ? "sidebar-nav-link active" : "sidebar-nav-link"
                }
              >
                {navItem.icon && <span className="sidebar-nav-icon">{navItem.icon()}</span>}
                <span>{navItem.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user">
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user.name}</span>
              <span className="sidebar-user-role">{user.systemRole}</span>
            </div>
            <button className="sidebar-logout-btn" onClick={handleLogout}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
