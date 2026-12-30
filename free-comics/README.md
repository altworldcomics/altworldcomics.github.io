# Free Comics — publishing a new issue

The library and reader share `catalog.json`. No server or build step is required.

1. Create a folder under `free-comics/issues/<issue-id>/`.
2. Upload the special issue's approved cover and story pages as ordered WebP/JPG files, and optionally a free PDF.
3. In `catalog.json`, set the comic's `cover`, `pages` (an explicit ordered list, cover first if desired), optional `pdf`, and `status` to `published`. Paths are relative to `free-comics/`.
4. Confirm the issue opens at `/free-comics/reader.html?comic=<issue-id>` and every page loads before sharing.

The catalogue will only enable reading for published issues with at least one page. Coming-soon entries display artwork from the main series, labeled accordingly. Never add paid or exclusive book content to the free reader without appropriate release rights.

Example fields:
```json
{
  "id": "example",
  "title": "Example issue",
  "edition": "Special",
  "genre": "Fantasy",
  "status": "published",
  "cover": "issues/example/cover.webp",
  "pages": ["issues/example/cover.webp", "issues/example/01.webp"],
  "pdf": "issues/example/example.pdf",
  "seriesUrl": "../comics/example/"
}
```
