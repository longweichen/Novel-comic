import { Header } from "../components/Header";
import { useTranslation, Language } from "../i18n";

const HELP_CONTENT: Record<Language, { title: string; content: React.ReactNode }> = {
  zh: {
    title: "使用帮助文档",
    content: (
      <div className="help-content">
        <h2>1. 网站简介 (NC - Novel and Comic)</h2>
        <p>欢迎来到创作档案馆（NC）。这是一个集成了高质量小说与漫画阅读的沉浸式平台。您可以在首页通过顶部的切换按钮在“小说”与“漫画”之间进行自由切换。</p>
        
        <h2>2. 搜索与筛选</h2>
        <p>在首页的搜索框中输入关键字，可以实时搜索您想看的标题、作者或者相关标签（如：科幻、都市）。在搜索框下方，我们为您准备了快速标签过滤器，点击标签即可查看所有包含该标签的作品。</p>
        <img src="/docs/search_filter.png" alt="Search and filter demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />
        
        <h2>3. 如何阅读</h2>
        <p>点击任何一张作品卡片即可进入详情页。在详情页点击章节即可开始阅读。在阅读器中，您可以：</p>
        <ul>
          <li>点击左上角的“返回”回到详情页。</li>
          <li>点击“目录”在侧边栏中快速跳转到其他章节。</li>
          <li>阅读到页面底部时，点击“下一章”继续阅读。</li>
        </ul>
        <img src="/docs/reading.png" alt="Reading interface demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />

        <h2>4. 收藏与个人书架</h2>
        <p>如果您喜欢某部作品，可以在详情页点击“🤍 收藏本书”。（注意：您需要先点击右上角进行注册/登录）。收藏后的作品会保存在您的本地浏览器中，登录后点击右上角您的用户名，选择“🔖 我的收藏书架”即可只查看您已收藏的内容。</p>

        <h2>5. 多语言与个性化外观</h2>
        <p>您可以点击右上角的“⚙️”齿轮图标打开设置面板。在这里您可以：</p>
        <ul>
          <li><strong>切换语言</strong>：在中文、英文和日文之间无缝切换。</li>
          <li><strong>切换纯色主题</strong>：选择绿、粉、灰、蓝等清新配色，让阅读界面更护眼。</li>
          <li><strong>切换背景图</strong>：一键更换星空、赛博朋克或魔法图书馆等精美壁纸。</li>
        </ul>
        <img src="/docs/settings.png" alt="Settings modal demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />
      </div>
    )
  },
  en: {
    title: "Help & Documentation",
    content: (
      <div className="help-content">
        <h2>1. Introduction (NC - Novel and Comic)</h2>
        <p>Welcome to Creative Archive (NC), an immersive platform integrating high-quality novels and comics. You can freely switch between "Novels" and "Comics" using the top switch button on the homepage.</p>
        
        <h2>2. Search and Filter</h2>
        <p>Enter keywords in the search box on the homepage to search for titles, authors, or tags (e.g., Sci-Fi, Urban). Below the search box, we provide quick tag filters. Click a tag to see all related works.</p>
        <img src="/docs/search_filter.png" alt="Search and filter demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />
        
        <h2>3. How to Read</h2>
        <p>Click on any work card to enter the detail page. Click a chapter to start reading. In the reader, you can:</p>
        <ul>
          <li>Click "Back" on the top left to return to the detail page.</li>
          <li>Click "Index" to quickly jump to other chapters via the sidebar.</li>
          <li>At the bottom of the page, click "Next Chapter" to continue reading.</li>
        </ul>
        <img src="/docs/reading.png" alt="Reading interface demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />

        <h2>4. Favorites & Bookshelf</h2>
        <p>If you like a work, you can click "🤍 Add to Favorites" on its detail page. (Note: You need to Register/Login from the top right corner first). Favorited works are saved locally. After logging in, click your username on the top right and select "🔖 My Favorites" to view only your saved content.</p>

        <h2>5. Multi-language & Appearance</h2>
        <p>You can click the "⚙️" gear icon on the top right to open the settings panel, where you can:</p>
        <ul>
          <li><strong>Change Language</strong>: Seamlessly switch between Chinese, English, and Japanese.</li>
          <li><strong>Solid Themes</strong>: Choose fresh color schemes like Green, Pink, Gray, or Blue to protect your eyes.</li>
          <li><strong>Background Images</strong>: Apply beautiful wallpapers like Starry Night, Cyberpunk, or Library with one click.</li>
        </ul>
        <img src="/docs/settings.png" alt="Settings modal demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />
      </div>
    )
  },
  ja: {
    title: "ヘルプとドキュメント",
    content: (
      <div className="help-content">
        <h2>1. サイトの紹介 (NC - Novel and Comic)</h2>
        <p>創作アーカイブ（NC）へようこそ。ここは高品質な小説と漫画を集めた没入型プラットフォームです。ホームページ上部のボタンで「小説」と「漫画」を自由に切り替えることができます。</p>
        
        <h2>2. 検索とフィルタ</h2>
        <p>ホームページの検索ボックスにキーワードを入力すると、タイトル、作者、タグ（SF、都市など）を検索できます。検索ボックスの下にはクイックタグフィルタがあり、タグをクリックするだけで関連作品を表示できます。</p>
        <img src="/docs/search_filter.png" alt="Search and filter demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />
        
        <h2>3. 読み方</h2>
        <p>作品カードをクリックすると詳細ページに入ります。章をクリックして読み始めましょう。リーダーでは以下の操作が可能です：</p>
        <ul>
          <li>左上の「戻る」をクリックして詳細ページに戻ります。</li>
          <li>「目次」をクリックしてサイドバーから他の章にすばやくジャンプします。</li>
          <li>ページの一番下まで読んだら、「次の話」をクリックして続きを読むことができます。</li>
        </ul>
        <img src="/docs/reading.png" alt="Reading interface demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />

        <h2>4. お気に入り本棚</h2>
        <p>気に入った作品があれば、詳細ページで「🤍 ブックマーク」をクリックしてください。（注意：右上で登録/ログインする必要があります）。ログイン後、右上のユーザー名をクリックし、「🔖 お気に入り」を選択すると、保存したコンテンツのみを表示できます。</p>

        <h2>5. 多言語と外観のカスタマイズ</h2>
        <p>右上の「⚙️」歯車アイコンをクリックして設定パネルを開き、以下の設定ができます：</p>
        <ul>
          <li><strong>言語の変更</strong>：中国語、英語、日本語をシームレスに切り替え。</li>
          <li><strong>単色テーマ</strong>：目に優しいグリーン、ピンク、グレー、ブルーなどの配色を選択。</li>
          <li><strong>背景画像</strong>：星空、サイバーパンク、魔法の図書館などの美しい壁紙をワンクリックで適用。</li>
        </ul>
        <img src="/docs/settings.png" alt="Settings modal demo" style={{ width: '100%', maxWidth: '600px', borderRadius: '8px', marginTop: '10px', border: '1px solid var(--line-strong)' }} />
      </div>
    )
  }
};

export function HelpPage() {
  const { lang } = useTranslation();
  const currentContent = HELP_CONTENT[lang];

  return (
    <>
      <Header showBack={true} backTarget="/" />
      <main className="page detail-page">
        <header>
          <div className="detail-title-row">
            <h1>{currentContent.title}</h1>
          </div>
        </header>
        <section className="novel-body" style={{ background: 'var(--panel)', padding: '40px', borderRadius: '12px', marginTop: '20px' }}>
          {currentContent.content}
        </section>
      </main>
    </>
  );
}
