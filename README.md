# Felix Chiu — Personal website

Open `index.html` in a browser. The site works without a build step or a network connection. You can also serve the folder with `python3 -m http.server 8000` and visit http://localhost:8000.

## Edit content

Update `content.js` to change the introduction, About page, and posts. Each post needs a unique URL-friendly slug, an ISO date (YYYY-MM-DD), a title, a description, and an array of paragraphs. The home page automatically shows the three newest posts. The current text and posts are sample copy.

## Design

The palette and theme variables are in `style.css`. Commit Mono is included locally in `assets/` with its SIL Open Font License. The theme switch remembers the visitor’s choice. Page transitions respect reduced-motion preferences.

## Publish

Upload the contents of this folder to any static web host. Hash-based routes work without server configuration.
