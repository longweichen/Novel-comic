from __future__ import annotations

from fastapi.testclient import TestClient


def test_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"


def test_novel_listing_and_filtering(client: TestClient) -> None:
    response = client.get("/api/novels", params={"q": "影湖", "tag": "悬疑", "page": 1, "pageSize": 10})
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] == 1
    assert payload["items"][0]["slug"] == "shadow-lake"


def test_comic_listing(client: TestClient) -> None:
    response = client.get("/api/comics")
    assert response.status_code == 200
    payload = response.json()
    assert payload["total"] == 1
    assert payload["items"][0]["slug"] == "ink-city"


def test_novel_detail(client: TestClient) -> None:
    response = client.get("/api/novels/shadow-lake")
    assert response.status_code == 200
    payload = response.json()
    assert payload["chapterCount"] == 2
    assert payload["chapters"][0]["id"] == "001-awake"


def test_comic_detail(client: TestClient) -> None:
    response = client.get("/api/comics/ink-city")
    assert response.status_code == 200
    payload = response.json()
    assert payload["chapterCount"] == 1
    assert payload["chapters"][0]["pageCount"] == 2


def test_novel_chapter_sanitizes_html(client: TestClient) -> None:
    response = client.get("/api/novels/shadow-lake/chapters/001-awake")
    assert response.status_code == 200
    payload = response.json()
    assert payload["prevChapterId"] is None
    assert payload["nextChapterId"] == "002-night-watch"
    assert "<script>" not in payload["html"]


def test_comic_chapter_images(client: TestClient) -> None:
    response = client.get("/api/comics/ink-city/chapters/001-prologue")
    assert response.status_code == 200
    payload = response.json()
    assert payload["prevChapterId"] is None
    assert payload["nextChapterId"] is None
    assert len(payload["imageUrls"]) == 2
    assert payload["imageUrls"][0].startswith("/media/comics/ink-city/chapters/001-prologue/")


def test_invalid_slug_returns_400(client: TestClient) -> None:
    response = client.get("/api/novels/BadSlug")
    assert response.status_code == 400


def test_missing_chapter_returns_404(client: TestClient) -> None:
    response = client.get("/api/novels/shadow-lake/chapters/404-missing")
    assert response.status_code == 404
