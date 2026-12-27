# Utility Desk

Utility Desk is a browser-only toolkit with 58 tools for CSC and everyday tasks, including PDF tools, document conversions, photo and signature preparation, metadata cleaning, QR codes, English OCR, and local centre management.

## Run locally

No build, API key, database, or backend is needed. From the repository directory, run:

```sh
python -m http.server 8080 --directory dist
```

Open http://localhost:8080 in a modern browser. Localhost or HTTPS is required for secure-context features such as offline caching and PDF password protection.

## Deploy

Publish the contents of `dist/` as a static website, with appropriate MIME types for JavaScript modules (`.mjs`), WebAssembly (`.wasm`), and the OCR language data. Use HTTPS. There is no build command. The service worker and manifest must be served from the website's root directory, and the bundled vendor assets must be retained.

The offline toolkit downloads the static resources in advance. Customer files are processed in the browser. Customer register, billing, checklists, recent tools, favourites and preferences are stored locally; they are not synced between browsers or domains. Records are not encrypted.

Office conversions are text/value-oriented rather than preserving every element of Microsoft Office layout. PDF image compression and redaction flatten pages into images. The metadata tool removes standard Office document properties, not comments or tracked changes. Verify output against official application requirements before submitting. QR decoding works best on clear images. The background changer works best with a flat colour background.

The third-party libraries and their license notices are included under `dist/vendor/`. The application is ready to run as shipped.
