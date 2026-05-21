import React, { useState, useEffect } from "react";
import { useTranslation, Language } from "../i18n";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { t, lang, setLang } = useTranslation();
  const [selectedBg, setSelectedBg] = useState("none");
  const [selectedColor, setSelectedColor] = useState("default");

  const BACKGROUNDS = [
    { id: "none", name: t("bg_none"), url: "" },
    { id: "starry_night", name: t("bg_starry"), url: "/backgrounds/starry_night.png" },
    { id: "cyberpunk_city", name: t("bg_cyber"), url: "/backgrounds/cyberpunk_city.png" },
    { id: "cozy_library", name: t("bg_library"), url: "/backgrounds/cozy_library.png" },
  ];

  const COLORS = [
    { id: "default", name: t("color_default"), bg: "", grad: "" },
    { id: "green", name: t("color_green"), bg: "#f0fdf4", grad: "#dcfce7" },
    { id: "pink", name: t("color_pink"), bg: "#fdf2f8", grad: "#fce7f3" },
    { id: "gray", name: t("color_gray"), bg: "#f8fafc", grad: "#f1f5f9" },
    { id: "blue", name: t("color_blue"), bg: "#eff6ff", grad: "#dbeafe" },
  ];

  useEffect(() => {
    const savedBg = localStorage.getItem("nc_bg_preference") || "none";
    const savedColor = localStorage.getItem("nc_color_preference") || "default";
    setSelectedBg(savedBg);
    setSelectedColor(savedColor);
  }, [isOpen]);

  const handleBgSelect = (id: string, url: string) => {
    setSelectedBg(id);
    localStorage.setItem("nc_bg_preference", id);
    
    if (id === "none") {
      document.body.style.removeProperty("--bg-image");
      document.body.classList.remove("has-bg-image");
    } else {
      document.body.style.setProperty("--bg-image", `url('${url}')`);
      document.body.classList.add("has-bg-image");
    }
  };

  const handleColorSelect = (color: typeof COLORS[0]) => {
    setSelectedColor(color.id);
    localStorage.setItem("nc_color_preference", color.id);
    
    if (color.id === "default") {
      document.documentElement.style.removeProperty('--bg');
      document.documentElement.style.removeProperty('--bg-grad-1');
    } else {
      document.documentElement.style.setProperty('--bg', color.bg);
      document.documentElement.style.setProperty('--bg-grad-1', color.grad);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="auth-modal settings-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="关闭">
          ✕
        </button>
        <h2 className="settings-title">{t("settings_title")}</h2>
        
        <div className="settings-section" style={{ marginBottom: '24px' }}>
          <h3>{t("language_setting")}</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(["zh", "en", "ja"] as Language[]).map(l => (
              <button
                key={l}
                onClick={() => setLang(l)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '16px',
                  border: lang === l ? '2px solid var(--accent)' : '1px solid var(--line-strong)',
                  background: lang === l ? 'var(--accent-weak)' : 'var(--panel)',
                  color: lang === l ? 'var(--accent)' : 'var(--text)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                {l === 'zh' ? '🇨🇳 中文' : l === 'en' ? '🇺🇸 English' : '🇯🇵 日本語'}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-section" style={{ marginBottom: '24px' }}>
          <h3>{t("solid_theme")}</h3>
          <div className="color-flex" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {COLORS.map((color) => (
              <button
                key={color.id}
                onClick={() => handleColorSelect(color)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: selectedColor === color.id ? '2px solid var(--accent)' : '1px solid var(--line-strong)',
                  background: color.bg || 'var(--panel)',
                  cursor: 'pointer',
                  transform: selectedColor === color.id ? 'scale(1.1)' : 'scale(1)',
                  transition: 'transform 0.2s'
                }}
                title={color.name}
              />
            ))}
          </div>
        </div>

        <div className="settings-section">
          <h3>{t("bg_image")}</h3>
          <div className="bg-grid">
            {BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                className={`bg-option ${selectedBg === bg.id ? "active" : ""}`}
                onClick={() => handleBgSelect(bg.id, bg.url)}
              >
                {bg.url ? (
                  <div className="bg-preview" style={{ backgroundImage: `url('${bg.url}')` }} />
                ) : (
                  <div className="bg-preview default-preview" />
                )}
                <span>{bg.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

