import React, { useState } from "react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (username: string) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!username.trim() || !password.trim()) {
      setError("用户名和密码不能为空");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }

    setLoading(true);

    // Simulate network delay for premium feel
    setTimeout(() => {
      try {
        const users = JSON.parse(localStorage.getItem("nc_users") || "[]");

        if (isLogin) {
          // Login Logic
          const user = users.find(
            (u: any) => u.username === username && u.password === password
          );
          if (user) {
            localStorage.setItem("nc_currentUser", username);
            setSuccessMsg("登录成功！");
            setTimeout(() => {
              onSuccess(username);
              onClose();
              // Reset
              setUsername("");
              setPassword("");
              setSuccessMsg("");
            }, 1000);
          } else {
            setError("用户名或密码错误");
          }
        } else {
          // Register Logic
          const exists = users.some((u: any) => u.username === username);
          if (exists) {
            setError("该用户名已被注册");
          } else {
            users.push({ username, password });
            localStorage.setItem("nc_users", JSON.stringify(users));
            localStorage.setItem("nc_currentUser", username);
            setSuccessMsg("注册成功并已自动登录！");
            setTimeout(() => {
              onSuccess(username);
              onClose();
              // Reset
              setUsername("");
              setPassword("");
              setConfirmPassword("");
              setSuccessMsg("");
            }, 1000);
          }
        }
      } catch (err) {
        setError("操作失败，请重试");
      } finally {
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="关闭">
          ✕
        </button>
        <div className="auth-tabs">
          <button
            className={`auth-tab ${isLogin ? "active" : ""}`}
            onClick={() => {
              setIsLogin(true);
              setError("");
            }}
          >
            登录
          </button>
          <button
            className={`auth-tab ${!isLogin ? "active" : ""}`}
            onClick={() => {
              setIsLogin(false);
              setError("");
            }}
          >
            注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="auth-username">用户名</label>
            <input
              id="auth-username"
              type="text"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">密码</label>
            <input
              id="auth-password"
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="auth-confirm-password">确认密码</label>
              <input
                id="auth-confirm-password"
                type="password"
                placeholder="请再次输入密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                autoComplete="new-password"
              />
            </div>
          )}

          {error && <div className="auth-error">{error}</div>}
          {successMsg && <div className="auth-success">{successMsg}</div>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? <span className="spinner"></span> : isLogin ? "立即登录" : "立即注册"}
          </button>
        </form>
      </div>
    </div>
  );
}
