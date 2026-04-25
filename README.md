# Novel-comic

一个本地内容驱动的小说和漫画阅读网站。项目会读取根目录的 `content` 文件夹，在构建时生成静态 JSON 和图片资源，因此可以直接部署到 Netlify，不需要长期运行后端服务器。

## 功能

- 小说和漫画两个分区
- 作品列表、搜索、标签筛选
- 作品详情和章节目录
- 小说 Markdown 阅读页
- 漫画图片阅读页
- 上一章、下一章和目录抽屉
- Netlify 静态部署支持

## 项目结构

```text
content/                 # 小说和漫画源内容
frontend/                # React + Vite 前端
frontend/scripts/        # 静态数据生成脚本
backend/                 # FastAPI 版本参考和测试
netlify.toml             # Netlify 构建配置
run_dev.bat              # 本地一键启动脚本
```

## 内容格式

小说放在：

```text
content/novels/{slug}/meta.json
content/novels/{slug}/chapters/001-title.md
```

漫画放在：

```text
content/comics/{slug}/meta.json
content/comics/{slug}/chapters/001-title/001.png
content/comics/{slug}/chapters/001-title/002.png
```

`meta.json` 示例：

```json
{
  "title": "静城回声",
  "author": "你",
  "summary": "在一座会删除记忆的城市里，记录员试图找回自己写过的第一章。",
  "tags": ["科幻", "悬疑", "成长"]
}
```

## 本地运行

在项目根目录点击 Codex 的 `Run` 按钮，或手动运行：

```powershell
.\run_dev.bat
```

也可以只启动前端：

```powershell
cd frontend
npm install
npm run dev
```

打开：

```text
http://127.0.0.1:5173
```

## 构建

```powershell
cd frontend
npm run build
```

构建前会自动运行：

```powershell
npm run generate
```

这个步骤会读取 `content`，生成：

```text
frontend/public/data/
frontend/public/media/
```

然后 Vite 会输出最终网站到：

```text
frontend/dist
```

## 部署到 Netlify

在 Netlify 选择 GitHub 仓库 `longweichen/Novel-comic`。

Netlify 会读取 `netlify.toml`，使用以下配置：

```text
Build command: npm --prefix frontend ci && npm --prefix frontend run build
Publish directory: frontend/dist
```

部署完成后，别人就可以通过 Netlify 提供的网址访问网站。

## 更新内容后重新上线

1. 修改 `content` 文件夹里的小说、漫画或图片。
2. 提交并推送到 GitHub。
3. Netlify 会自动重新构建并发布新版本。

常用命令：

```powershell
git add content
git commit -m "Update content"
git push
```

## 测试

后端测试：

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -q
```

前端测试：

```powershell
cd frontend
npm run test
```

生产构建检查：

```powershell
cd frontend
npm run build
```
