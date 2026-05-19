import { useState, useEffect } from "react";

export type Language = "zh" | "en" | "ja";

const DICTIONARY = {
  zh: {
    login_register: "登录 / 注册",
    logout: "🚪 退出登录",
    my_shelf: "🔖 我的收藏书架",
    show_all: "🔖 显示全部作品",
    back: "返回",
    toc: "目录",
    settings_title: "外观设置",
    help_link: "帮助",
    language_setting: "语言设定 (Language)",
    solid_theme: "纯色主题 (浅色模式下生效)",
    bg_image: "网页背景图",
    
    // Home
    novels_tab: "小说",
    comics_tab: "漫画",
    hero_title: "创作档案馆",
    hero_sub_novels: "小说书架",
    hero_sub_comics: "漫画陈列",
    search_label: "搜索",
    search_placeholder: "输入标题、作者、标签关键词",
    all_category: "全部",
    works_count: "个作品",
    works_count_fav: "（已收藏）",
    loading: "加载中...",
    empty_favs: "您的收藏夹还是空的，快去收藏作品吧！",
    empty_list: "当前没有可展示内容。",
    
    // Auth Modal
    login_tab: "登录",
    register_tab: "注册",
    username: "用户名",
    username_placeholder: "请输入用户名",
    password: "密码",
    password_placeholder: "请输入密码",
    confirm_password: "确认密码",
    confirm_password_placeholder: "请再次输入密码",
    login_btn: "立即登录",
    register_btn: "立即注册",
    processing: "处理中...",
    login_alert: "请先登录以收藏作品！",
    
    // Detail
    favorite_add: "🤍 收藏本书",
    favorite_remove: "❤️ 已加入书架",
    author: "作者",
    chapters: "章节",
    updated: "更新时间",
    summary_empty: "暂无简介。",
    page_count: "页",
    
    // Reader
    prev_chapter: "上一章",
    next_chapter: "下一章",
    is_first_chapter: "已经是第一章",
    is_last_chapter: "已经是最后一章",
    image_retry: "图片加载失败，点击重试",
    chapter_load_error: "章节加载失败",
    
    // Settings
    bg_none: "无背景图",
    bg_starry: "星空幻想",
    bg_cyber: "赛博霓虹",
    bg_library: "魔法图书馆",
    color_default: "默认",
    color_green: "护眼绿",
    color_pink: "樱花粉",
    color_gray: "极简灰",
    color_blue: "静谧蓝"
  },
  en: {
    login_register: "Login / Register",
    logout: "🚪 Logout",
    my_shelf: "🔖 My Favorites",
    show_all: "🔖 Show All",
    back: "Back",
    toc: "Index",
    settings_title: "Appearance",
    help_link: "Help",
    language_setting: "Language",
    solid_theme: "Solid Theme (Light Mode)",
    bg_image: "Background Image",
    novels_tab: "Novels",
    comics_tab: "Comics",
    hero_title: "Creative Archive",
    hero_sub_novels: "Novel Bookshelf",
    hero_sub_comics: "Comic Gallery",
    search_label: "Search",
    search_placeholder: "Search title, author, or tags",
    all_category: "All",
    works_count: " works",
    works_count_fav: " (Favorited)",
    loading: "Loading...",
    empty_favs: "Your favorite shelf is empty!",
    empty_list: "No content to display.",
    login_tab: "Login",
    register_tab: "Register",
    username: "Username",
    username_placeholder: "Enter username",
    password: "Password",
    password_placeholder: "Enter password",
    confirm_password: "Confirm",
    confirm_password_placeholder: "Enter password again",
    login_btn: "Login Now",
    register_btn: "Register Now",
    processing: "Processing...",
    login_alert: "Please login to favorite!",
    favorite_add: "🤍 Add to Favorites",
    favorite_remove: "❤️ Favorited",
    author: "Author",
    chapters: "Chapters",
    updated: "Updated",
    summary_empty: "No summary available.",
    page_count: "Pages",
    prev_chapter: "Prev Chapter",
    next_chapter: "Next Chapter",
    is_first_chapter: "Already at first chapter",
    is_last_chapter: "Already at last chapter",
    image_retry: "Failed to load image, click to retry",
    chapter_load_error: "Failed to load chapter",
    bg_none: "None",
    bg_starry: "Starry Night",
    bg_cyber: "Cyberpunk",
    bg_library: "Library",
    color_default: "Default",
    color_green: "Green",
    color_pink: "Pink",
    color_gray: "Gray",
    color_blue: "Blue"
  },
  ja: {
    login_register: "ログイン / 登録",
    logout: "🚪 ログアウト",
    my_shelf: "🔖 お気に入り",
    show_all: "🔖 すべて表示",
    back: "戻る",
    toc: "目次",
    settings_title: "外観設定",
    help_link: "ヘルプ",
    language_setting: "言語 (Language)",
    solid_theme: "単色テーマ",
    bg_image: "背景画像",
    novels_tab: "小説",
    comics_tab: "漫画",
    hero_title: "創作アーカイブ",
    hero_sub_novels: "小説の本棚",
    hero_sub_comics: "漫画ギャラリー",
    search_label: "検索",
    search_placeholder: "タイトル、作者、タグを検索",
    all_category: "すべて",
    works_count: " 作品",
    works_count_fav: "（お気に入り）",
    loading: "読み込み中...",
    empty_favs: "お気に入りはまだありません！",
    empty_list: "表示するコンテンツがありません。",
    login_tab: "ログイン",
    register_tab: "登録",
    username: "ユーザー名",
    username_placeholder: "ユーザー名を入力",
    password: "パスワード",
    password_placeholder: "パスワードを入力",
    confirm_password: "パスワード確認",
    confirm_password_placeholder: "もう一度入力",
    login_btn: "ログイン",
    register_btn: "登録する",
    processing: "処理中...",
    login_alert: "お気に入りに追加するにはログインしてください！",
    favorite_add: "🤍 ブックマーク",
    favorite_remove: "❤️ ブックマーク済み",
    author: "作者",
    chapters: "話",
    updated: "更新日",
    summary_empty: "あらすじはありません。",
    page_count: "ページ",
    prev_chapter: "前の話",
    next_chapter: "次の話",
    is_first_chapter: "これが最初のエピソードです",
    is_last_chapter: "これが最後のエピソードです",
    image_retry: "画像の読み込みに失敗しました。クリックして再試行",
    chapter_load_error: "章の読み込みに失敗しました",
    bg_none: "なし",
    bg_starry: "星空",
    bg_cyber: "サイバー",
    bg_library: "図書館",
    color_default: "標準",
    color_green: "グリーン",
    color_pink: "ピンク",
    color_gray: "グレー",
    color_blue: "ブルー"
  }
};

const TAGS_DICTIONARY: Record<string, Record<Language, string>> = {
  "成长": { zh: "成长", en: "Growth", ja: "成長" },
  "科幻": { zh: "科幻", en: "Sci-Fi", ja: "SF" },
  "科幻惊悚": { zh: "科幻惊悚", en: "Sci-Fi Thriller", ja: "SFスリラー" },
  "克苏鲁": { zh: "克苏鲁", en: "Cthulhu", ja: "クトゥルフ" },
  "冒险": { zh: "冒险", en: "Adventure", ja: "冒険" },
  "奇幻": { zh: "奇幻", en: "Fantasy", ja: "ファンタジー" },
  "悬疑": { zh: "悬疑", en: "Mystery", ja: "ミステリー" },
  "蒸汽朋克": { zh: "蒸汽朋克", en: "Steampunk", ja: "スチームパンク" },
  "治愈": { zh: "治愈", en: "Healing", ja: "癒やし" },
  "都市": { zh: "都市", en: "Urban", ja: "都市" }
};

type DictKey = keyof typeof DICTIONARY["zh"];

// Global event target for lang changes
const langEventTarget = new EventTarget();

export function getLang(): Language {
  return (localStorage.getItem("nc_language") as Language) || "zh";
}

export function setLang(lang: Language) {
  localStorage.setItem("nc_language", lang);
  langEventTarget.dispatchEvent(new Event("langChange"));
}

export function useTranslation() {
  const [lang, setLangState] = useState<Language>(getLang());

  useEffect(() => {
    const handleLangChange = () => setLangState(getLang());
    langEventTarget.addEventListener("langChange", handleLangChange);
    // Sync across tabs
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "nc_language") handleLangChange();
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      langEventTarget.removeEventListener("langChange", handleLangChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const t = (key: DictKey): string => {
    return DICTIONARY[lang]?.[key] || DICTIONARY["zh"][key];
  };

  const tTag = (tagStr: string): string => {
    return TAGS_DICTIONARY[tagStr]?.[lang] || tagStr;
  };

  return { t, tTag, lang, setLang };
}
