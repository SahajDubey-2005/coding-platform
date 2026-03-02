import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;

  const practiceActive = currentPath.startsWith('/practice');
  const contestActive = currentPath.startsWith('/contest');
  const leaderboardActive = currentPath.startsWith('/leaderboard');

  return (
    <nav>
      <span className="logo" onClick={() => navigate('/')}>
        <span className="logo-static">&lt;Code</span>
        <span className="logo-verse">Verse</span>
        <span className="logo-static">/&gt;</span>
      </span>
      <ul className="nav-links">
        <li>
          <Link
            to="/practice"
            className={practiceActive ? 'nav-active-border' : undefined}
          >
            Practice
          </Link>
        </li>
        <li>
          <Link
            to="/contest"
            className={contestActive ? 'nav-pill' : undefined}
          >
            Contest
          </Link>
        </li>
        <li>
          <Link
            to="/leaderboard"
            className={leaderboardActive ? 'nav-pill' : undefined}
          >
            Leaderboard
          </Link>
        </li>
      </ul>
      <div className="nav-right">
        {!isAuthenticated && (
          <>
            <button className="btn-login" onClick={() => navigate('/login')}>
              Login
            </button>
            <button className="btn-signup" onClick={() => navigate('/signup')}>
              Sign Up
            </button>
          </>
        )}
        {isAuthenticated && (
          <>
            <button className="nav-profile-btn" onClick={() => navigate('/profile')}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="#fff"
                aria-hidden="true"
              >
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
              Profile
            </button>
            <button
              className="btn-login"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

