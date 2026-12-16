# the-home-professionals

Website for The Home Professionals, built with [Vite](https://vite.dev).

```
npm install
npm run dev      # local development
npm run build    # production build in dist/
```

- `services.html` has the packages and add-ons; `specialist-services.html` is enquiry only.
- Pages are the `.html` files in the root. Shared styles and scripts are in `src/`, images in `public/images/`.
- The booking form (`src/contact.js`) sends enquiries through Web3Forms.
- Netlify builds and publishes every push to `main` (see `netlify.toml`).
- `gallery.html` and `drafts/testimonials.html` are not in the live build until there are real photos and client quotes.
- `seo.js` adds the share tags, business data, `sitemap.xml`, `robots.txt` and `llms.txt` at build time. **When prices, hours, phone or suburbs change, update it too.** The build stops if its prices don't match `services.html`.
- Photos are WebP at 640 and 1200 pixels wide (`photo-name-640.webp`, `photo-name-1200.webp`).
