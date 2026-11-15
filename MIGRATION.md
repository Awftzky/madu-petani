# Migration Guide: Vanilla → React

This project migrated from plain HTML, CSS, and JavaScript to React with Vite.
The original files are preserved in `legacy/` and must not be deleted until the
conversion is finished.

## Current Structure

```
madu-petani/
├── index.html          # Vite entry point (loads src/main.jsx)
├── package.json
├── vite.config.js
├── docs/               # Screenshots and client material (unchanged)
├── legacy/             # Original vanilla files, kept for reference
│   ├── index.html      # Home page (vanilla)
│   ├── products.html   # Product catalog (vanilla)
│   ├── product-detail.html
│   ├── order.html      # Order / contact form (vanilla)
│   ├── script.js
│   └── style.css
└── src/
    ├── App.jsx         # Root component (Vite default, to be replaced in phase 2)
    ├── main.jsx        # React bootstrap
    ├── index.css       # Vite default styles, to be replaced by legacy/style.css
    ├── App.css
    ├── assets/
    │   └── images/     # products/ and profile/ (moved from assets/images/)
    └── components/     # Empty, reserved for phase 2 components
```

## Phase 2 Conversion Map

Convert in this order, one legacy page at a time:

| Legacy file                  | Target component(s) in `src/components/`                  |
| ---------------------------- | --------------------------------------------------------- |
| `legacy/index.html`          | `Header`, `Home` (plus article/product preview cards)     |
| `legacy/products.html`       | `ProductList`, `ProductCard`                              |
| `legacy/product-detail.html` | `ProductDetail`                                           |
| `legacy/order.html`          | `OrderForm`                                               |
| `legacy/script.js`           | State and handlers in `App.jsx` or the relevant component |
| `legacy/style.css`           | `src/style.css`, imported once in `main.jsx`              |

Conversion notes:

- Replace `class=` with `className=` when porting markup into JSX.
- Product images now live at `src/assets/images/...`; import them in components
  (`import madu from '../assets/images/products/madu.jpg'`) instead of using
  relative `assets/...` paths.
- Keep the existing page content, wording, and TBD markers unchanged while
  converting; only the file format changes.
