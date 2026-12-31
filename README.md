# Utility Desk

**58 browser-based tools for CSC operators, students, office work and everyday tasks.**

Utility Desk brings document processing, PDF utilities, passport-size photos, signature preparation, file privacy tools and centre-management utilities into one convenient workspace. It runs entirely in a modern browser: no account, API key, backend server, database or installation is required.

## Live website

**[Open Utility Desk → https://ashu-scode.github.io/utility-desk/](https://ashu-scode.github.io/utility-desk/)**

Hosted on GitHub Pages over HTTPS. The deployed application is independent of ChatGPT and does not require a ChatGPT subscription to use.

## Highlights

- **58 tools in nine categories**, with task-focused navigation, synonym-aware search, quick access, favourites, recent tools and a saved grid/list preference.
- **Guided CSC workflows:** application files, document organisation, and scan/print. Mark steps complete, work at your own pace and open compatible output files directly in another tool without re-uploading.
- **CSC-ready photo and signature preparation:** passport photos, printable sheets, custom dimensions and upload-size limits.
- **Local file processing:** documents and images are processed on the user's device rather than uploaded to an application server.
- **Offline support:** download the bundled resources in advance and use core tools without an internet connection.
- **Responsive workspace** with light and dark themes, mobile-friendly layouts and labelled form controls.
- **Zero build step:** all application files and runtime libraries are included in this repository.

## Available tools

| Category | Count | Tools |
| --- | ---: | --- |
| CSC & photo | 14 | Passport photo studio; Signature maker; Photo / signature to KB; PDF to KB limit; Place signature on PDF; ID card print layout; Scan cleanup; Crop & rotate image; File size checker; Age calculator; Service receipt; Photo background changer; Document scanner; A4 print layout maker |
| Documents | 9 | Document creator; Word to PDF; PDF to Word; Word to text; CSV to Excel; Excel to CSV; Image / PDF OCR (English); Application letter; Hindi typing |
| Privacy & files | 7 | Metadata remover; Aadhaar privacy masking; Permanent PDF redaction; Protect PDF with password; ZIP manager; QR code generator; QR code reader |
| Centre management | 4 | Customer service register; Daily billing & expenses; Application checklist; Offline toolkit |
| PDF tools | 10 | Merge PDF; Extract PDF pages; Compress PDF; Rotate PDF; Images to PDF; PDF to images; Reorder PDF; PDF watermark; Page numbers; Extract PDF text |
| Image tools | 3 | Compress image; Resize image; Convert image |
| Text tools | 3 | Word counter; Text case converter; Clean up text |
| Developer tools | 4 | JSON formatter; Base64 encoder; URL encoder; Hash generator |
| Everyday tools | 4 | Password generator; Unit converter; Timestamp converter; Percentage calculator |
| **Total** | **58** | |

### Guided workflows (Phase 2)

Choose a task from **Start with a task** on the homepage, open each relevant step, then mark it complete to move to the next. Steps are optional and progress is session-only. Download any output you need to retain before continuing. Single PDF and image outputs can be passed directly to compatible tools in the same browser via **Continue working with this file**; if the browser does not support that operation, download and reopen the file manually. Tool dialogs also include shareable deep links and applicable guides.

### Typical workflows

- **Online application:** resize a photograph or signature to the prescribed dimensions and maximum file size; check the resulting file before uploading it to the relevant portal.
- **Document preparation:** scan or clean up a document photo, extract English text using OCR, combine pages into a PDF, and compress the file if needed.
- **Privacy:** remove standard metadata from a file, mask authorised copies of identity documents, or permanently redact selected PDF areas before sharing.
- **Daily office work:** create printable receipts and letters, convert CSV/Excel files, generate QR codes and maintain local checklists.

## Privacy and local data

Utility Desk does not need an application server or cloud account to process files. The static host serves the application's code and bundled libraries; selected documents are processed locally. Downloaded results remain on your device.

Customer register entries, billing records, checklists, favourites, recent tools and preferences are stored in the current browser's local storage. These records are **not encrypted**, backed up automatically, or synchronised across browsers, devices or domains. Clearing site data, using a different browser profile, migrating to a different domain or losing the device can remove access to them.

Use a trusted device and browser profile, especially for customer documents. Only process documents you own or are authorised to handle. This is an independent utility, not an official CSC, Aadhaar or government application portal.

## Install and use offline

1. Open the [live website](https://ashu-scode.github.io/utility-desk/) while connected to the internet.
2. Open **Centre management → Offline toolkit**.
3. Select **Download offline pack** and wait for the completion message.
4. Keep the cached data in the same browser profile.

The offline pack includes the application shell and bundled engines (including English OCR). The service worker caches static resources, not customer files. Browser storage may be cleared or evicted; keep internet access available for initial setup and updates.

To install the app, use **Install app** in the offline toolkit or your browser's install menu if supported. On iPhone, open the website in Safari, use Share, then Add to Home Screen. Installation availability depends on the browser and operating system.

## Run locally

### Requirements

- A modern browser with JavaScript enabled (such as Chrome, Edge, Firefox or Safari).
- Git, or a downloaded ZIP of the repository.
- Python 3 (only for the following local static-server example).

Clone the repository and serve the included files:

```sh
git clone https://github.com/Ashu-sCode/utility-desk.git
cd utility-desk
python -m http.server 8080 --directory dist
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

On Windows, use `py -m http.server 8080 --directory dist` if `python` is not recognised. Stop the server with Ctrl+C.

There is no npm install or build command. Use a local HTTP server rather than opening `index.html` directly as a file. Localhost or HTTPS is needed for secure-context features such as offline caching.

## Technology and repository structure

The application uses vanilla HTML, CSS and JavaScript, browser file and canvas APIs, local storage, Web Workers, WebAssembly and a service worker. It includes PDF.js, pdf-lib, QR libraries, an English OCR engine and locally bundled assets.

```text
utility-desk/
├── README.md
├── .gitignore
└── dist/                       # Ready-to-serve application
    ├── index.html              # Application shell
    ├── styles.css              # Shared tool styles and themes
    ├── ux.css                  # Responsive task-first dashboard and workflow panels
    ├── runtime.js              # File validation, job lifecycle and cancellation
    ├── app.js                  # Main workspace and core tools
    ├── csc.js                  # CSC-oriented tools
    ├── extras.js               # Additional utilities
    ├── icons.js                # Interface icons
    ├── manifest.webmanifest    # PWA configuration
    ├── sw.js                   # Service worker and offline cache
    ├── icon-192.png
    ├── icon-512.png
    └── vendor/                 # Bundled libraries, workers and data
```

## Hosting and deployment

### Current deployment: GitHub Pages

| Setting | Value |
| --- | --- |
| Repository | [Ashu-sCode/utility-desk](https://github.com/Ashu-sCode/utility-desk) |
| Application/source branch | `main` |
| Publishing branch | [`gh-pages`](https://github.com/Ashu-sCode/utility-desk/tree/gh-pages) |
| Pages source | Deploy from a branch |
| Publishing directory | `/ (root)` |
| Live URL | [ashu-scode.github.io/utility-desk/](https://ashu-scode.github.io/utility-desk/) |

The `main` branch contains the application under `dist/`. The `gh-pages` branch contains those deployable files directly at its root, with a `.nojekyll` marker. GitHub Pages serves the publishing branch, not the README or source branch.

### Publish future updates

1. Make and test application changes under `dist/` on `main`, then commit and push.
2. Check out the `gh-pages` branch in a separate Git worktree (for example, from a clone with both branches):
   ```sh
   git fetch origin
   git worktree add ../utility-desk-pages gh-pages
   ```
   If the local publishing branch does not exist yet, use `git worktree add -b gh-pages ../utility-desk-pages origin/gh-pages` instead.
3. Copy the contents of the updated `dist/` directory into the root of that worktree. Preserve `.nojekyll`, retain all bundled assets, and remove obsolete application files if appropriate.
4. Review changes in the publishing worktree, commit and push:
   ```sh
   git -C ../utility-desk-pages status
   git -C ../utility-desk-pages add -A
   git -C ../utility-desk-pages diff --cached --stat
   git -C ../utility-desk-pages commit -m "Deploy Utility Desk update"
   git -C ../utility-desk-pages push origin gh-pages
   ```
5. Check the Pages deployment in [GitHub Actions](https://github.com/Ashu-sCode/utility-desk/actions) and verify the live URL. Refresh the offline pack after updates; when changing cached assets, update the service-worker cache version as needed.

There is no automatic sync from `main` to `gh-pages` in the current deployment. README-only edits on `main` do not require republishing the app.

### Other static hosting providers

Publish the **contents** of `dist/` as the web root of a static site, without a build command. Enable HTTPS, retain the entire vendor directory and serve JavaScript modules (`.mjs`), WebAssembly (`.wasm`) and OCR data with compatible MIME types. Keep the service worker and manifest at the application's base path. The site can run on localhost or another compatible static host independently of GitHub Pages.

## Improved CSC workflows

- Passport studio: configurable print gap and margin, live first-sheet layout and pagination, optional verified JPG KB cap and print DPI metadata.
- Signature maker: live cleaned preview, adjustable padding and verified JPG size cap.
- Photo/signature resizer: before-and-after preview, crop positioning, exact dimension validation and strict minimum/maximum byte-size rules (1 KB = 1024 bytes). Unachievable settings fail rather than yielding a misleading download.
- PDF compression: text-preserving structural re-save, or deliberate image-only compression. Structural optimization may not shrink a file; both modes can invalidate signatures. The target-KB tool never provides an oversized result as a successful download.
- Document scanner: automatic corner suggestion on high-contrast paper, keyboard and pointer adjustment, and manual fallback.
- Metadata remover: before-and-after inventory of recognised container blocks and standard document properties. This is not exhaustive forensic detection.

## Clean workspace update

The default Home view presents six common CSC tools and a compact nine-category directory. The full 58-tool catalogue, favorites, recent tools, guided tasks and all seventeen help guides remain separate, accessible destinations. Search works across all categories regardless of the current view. The category picker lets users switch categories without opening the sidebar. Existing tool links, local preferences, offline downloads, SEO metadata and static guide pages are preserved.

## Phase 3: performance, reliability and safety

- The dashboard defers application scripts, and QR, PDF and OCR engines load only when required. The static catalogue remains present in the initial HTML.
- Long-running file operations display a processing panel and cancel control. Cancellation is cooperative at safe checkpoints; some main-thread encoding or worker startup must finish first. Dialog controls are locked while a file is being read or processed, preventing overlapping jobs.
- File handling rejects unsupported or empty inputs where meaningful, with guardrails of 150 MiB per file, 300 MiB per batch and 200 files per batch. File inspection and ZIP packaging can accept empty files. Decoded images are limited to 64 MP and raster PDF conversion to 100 pages per run. Complex PDFs, very large images and low-memory devices may need smaller batches.
- PDF rendering disables expression evaluation and limits raster dimensions. ZIP extraction checks declared sizes and CRC integrity; duplicate ZIP output names are made unique. Centre CSV exports neutralise common formula-like prefixes. The dashboard has a restrictive same-origin content security policy.
- Offline resources use an explicit allowlist, a versioned shell and reusable vendor cache. The offline toolkit reports actual cached resources and supports retry/repair and cancellation. It retains successfully cached resources when interrupted; customer files are not cached. Service-worker and browser support still vary.
- The GitHub Actions quality workflow runs algorithm and static checks, browser smoke tests, malformed-input and output tests, offline checks, and desktop/mobile-viewport catalogue checks across Chromium, Firefox and WebKit. This is not a substitute for testing physical devices and arbitrary input files.

## Developer checks

The `tests/` directory contains local algorithm checks and browser output smoke tests. From the repository root:

```sh
npm install --no-save @napi-rs/canvas
node tests/algorithm_checks.cjs
node tests/ux_checks.cjs
node tests/runtime_checks.cjs
python -m pip install playwright Pillow PyMuPDF
python -m playwright install chromium
python tests/smoke_tools.py
python tests/ux_smoke.py
python tests/reliability_smoke.py
python tests/compatibility_smoke.py
```

Tests use synthetic files and a local HTTP server, without uploading customer documents. Browser tests require an installed Chromium executable; set `CHROMIUM_EXECUTABLE` to use an existing installation.

## Limitations

- Word/PDF and spreadsheet conversions are text- or value-oriented and do not preserve every element of the original Office layout.
- OCR supports English; the Hindi OCR model is intentionally excluded. Hindi phonetic typing is a separate tool.
- PDF image-only compression and permanent redaction flatten processed pages into images, which can affect quality, text selectability and accessibility.
- Metadata removal targets supported standard metadata (including image EXIF/GPS and standard PDF/Office properties), not every possible hidden data source. Office comments and tracked changes are not removed.
- The photo background changer works best on a plain background. QR decoding works best with a clear, well-lit image.
- Large or complex files may be slower or exceed available browser memory; test on the intended device.
- Always inspect generated documents, page sizes, file sizes, redactions and photo dimensions against the target portal's requirements before using them.

## Deployment verification

The GitHub Pages migration was checked by opening the live dashboard, confirming all 58 tools were listed, generating a downloadable QR PNG and completing the offline pack download. These are deployment smoke checks, not a guarantee that every input format or browser works identically.

## Search visibility (SEO)

The homepage includes search and social metadata, a canonical URL, accurate web application structured data and the complete tool catalogue in its initial HTML. Seventeen static, linked guides explain common workflows, including signature creation, target-KB PDF compression, image-to-PDF conversion, page extraction, image compression, age calculation, background adjustment and QR generation. Each guide has its own title, description, canonical URL, social metadata, visible breadcrumbs, structured data, related links and a direct link to the working tool. An [About and privacy page](https://ashu-scode.github.io/utility-desk/about.html) explains local processing and limitations. Both the [XML sitemap](https://ashu-scode.github.io/utility-desk/sitemap.xml) and [text sitemap](https://ashu-scode.github.io/utility-desk/sitemap.txt) list the same 20 canonical pages. Update both sitemaps and the offline asset list when adding guides.

The [crawlable CSC tool guide directory](https://ashu-scode.github.io/utility-desk/guides/index.html) groups the guides by purpose, links to the [online application file checklist](https://ashu-scode.github.io/utility-desk/guides/online-application-files.html), and is reachable through the homepage footer and guide breadcrumbs. Six high-intent guides include practical examples and unique metadata. The existing canonical URLs, Search Console verification, browser processing and clean homepage remain intact. Google treats site names and search favicons as hostname-level features; because this project is a subdirectory, it cannot independently set the hostname’s displayed site identity. The PNG and SVG icons remain valid for the project itself.

To request discovery, add the live website as a URL-prefix property in Google Search Console, verify ownership and submit the sitemap. The included `robots.txt` is suitable when deployed at a host root; GitHub project sites use a subdirectory, so crawlers look for robots.txt at the domain root instead. No search-engine indexing, ranking or rich result is guaranteed. No fabricated ratings or reviews are included.

## Feedback, maintenance and licensing

For bugs or feature requests, open a [GitHub issue](https://github.com/Ashu-sCode/utility-desk/issues). Include the tool name, browser, expected result and reproduction steps, but do not attach private customer files or identity documents.

Third-party library license notices are included under [`dist/vendor/`](dist/vendor/). The public repository does not currently contain a separate project-level license file; third-party components retain their respective licenses.
