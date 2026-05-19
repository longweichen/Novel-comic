import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { AuthModal } from "./AuthModal";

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
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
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
            返回
          </Link>
        ) : (
          <Link className="logo-btn" to="/">
            <span className="logo-icon">📖</span>
            NC 创作档案馆
          </Link>
        )}
      </div>

      <div className="header-right">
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
                    🔖 {isShowingFavorites ? "显示全部作品" : "我的收藏书架"}
                  </button>
                )}
                <button className="dropdown-item logout" onClick={handleLogout}>
                  🚪 退出登录
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="login-btn" onClick={() => setIsAuthOpen(true)}>
            登录 / 注册
          </button>
        )}
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </header>
  );
}
