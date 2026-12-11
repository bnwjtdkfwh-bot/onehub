# OneHub v1.0

A mobile-responsive app and website directory built with plain HTML, CSS and JavaScript.

## Files
- `index.html` — page structure
- `styles.css` — responsive visual design
- `apps.js` — directory data; edit this file to add destinations
- `script.js` — search, category filters, favourites and recent links
- `privacy.html`, `terms.html` — starter policy pages that must be reviewed before public launch

## Run locally
Open `index.html` in a browser. For a more reliable local preview, use VS Code with the Live Server extension.

## Add a new listing
Open `apps.js` and add an object to `window.ONEHUB_APPS`:

```js
{
  id: "example",
  name: "Example",
  category: "Productivity",
  description: "A short explanation of the service.",
  url: "https://example.com/",
  initials: "E",
  color: "#5267d8",
  tags: "useful search keywords"
}
```

Use a unique `id`, a valid `https://` URL, and an existing category (or add the category in `script.js`).

## Deploy free with Cloudflare Pages + GitHub
1. Create a GitHub account and a new public repository named `onehub`.
2. Upload all files in this folder to the repository root.
3. Sign in to Cloudflare and open **Workers & Pages**.
4. Choose **Create application** → **Pages** → **Connect to Git**.
5. Select the `onehub` repository.
6. For a plain static site, leave the framework preset as **None**. No build command is required. Set the build command to `exit 0` and the build output directory to `.` (the repository root).
7. Deploy. Cloudflare will provide a `*.pages.dev` address.
8. Test the site on phone and desktop. Later, buy a custom domain and connect it from the Pages project's **Custom domains** settings.

Cloudflare's dashboard labels can change; follow its current Pages documentation if the menu differs.

## Before launch
- Confirm the brand name and domain are available; “OneHub” is a working name only.
- Replace the placeholder contact email and review the Privacy and Terms pages.
- Verify every listing and its destination.
- Add a clear affiliate disclosure before using affiliate links.
- Do not add advertising until you have reviewed the ad provider's policies and your site's content.
- Avoid copying third-party logos or implying official partnerships. Current cards use text initials rather than brand logos.
- Add an accessible way for visitors to report broken or inappropriate links.
- Consider a cookie/privacy notice if you later add analytics, advertising or tracking technologies.
