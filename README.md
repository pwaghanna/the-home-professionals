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
