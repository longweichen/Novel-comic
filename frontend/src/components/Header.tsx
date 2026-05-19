import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthModal } from "./AuthModal";
import { SettingsModal } from "./SettingsModal";
import { useTranslation } from "../i18n";

interface HeaderProps {
  showBack?: boolean;
  backTarget?: string;
  onFavoritesToggle?: (onlyFavs: boolean) => void;
  isShowingFavorites?: boolean;
}

export function Header({
  showBack = false,
  backTarget = "/",
  onFavoritesToggle,
  isShowingFavorites = false,
}: HeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = localStorage.getItem("nc_currentUser");
    setCurrentUser(user);

    // Click outside dropdown to close
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("nc_currentUser");
    setCurrentUser(null);
    setIsDropdownOpen(false);
    if (onFavoritesToggle && isShowingFavorites) {
      onFavoritesToggle(false);
    }
    window.location.reload(); // Quick sync
  };

  const handleAuthSuccess = (username: string) => {
    setCurrentUser(username);
  };

  return (
    <header className="global-header">
      <div className="header-left">
        {showBack ? (
          <Link className="back-btn" to={backTarget}>
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            {t("back")}
          </Link>
        ) : (
          <Link className="logo-btn" to="/">
            <span className="logo-icon">📖</span>
            NC
          </Link>
        )}
      </div>

      <div className="header-right">
        <button 
          className="settings-btn" 
          onClick={() => navigate('/help')} 
          title={t("help_link")}
          style={{ marginRight: '8px', padding: '0 12px', fontSize: '14px', borderRadius: '16px' }}
        >
          ❔ {t("help_link")}
        </button>

        <button className="settings-btn" onClick={() => setIsSettingsOpen(true)} title={t("settings_title")}>
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>

        {currentUser ? (
          <div className="user-profile" ref={dropdownRef}>
            <button
              className={`user-menu-trigger ${isDropdownOpen ? "active" : ""}`}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="avatar">{currentUser.charAt(0).toUpperCase()}</div>
              <span className="username">{currentUser}</span>
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="user-dropdown">
                {onFavoritesToggle && (
                  <button
                    className={`dropdown-item ${isShowingFavorites ? "active" : ""}`}
                    onClick={() => {
                      onFavoritesToggle(!isShowingFavorites);
                      setIsDropdownOpen(false);
                    }}
                  >
                    {isShowingFavorites ? t("show_all") : t("my_shelf")}
                  </button>
                )}
                <button className="dropdown-item logout" onClick={handleLogout}>
                  {t("logout")}
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="login-btn" onClick={() => setIsAuthOpen(true)}>
            {t("login_register")}
          </button>
        )}
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </header>
  );
}
