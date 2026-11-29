# ToolKit — Every tool you need. One place.

A free, privacy-first, all-in-one online tools platform. Built with **Next.js 14, TypeScript, React and Tailwind CSS**.

> **Your files stay on your device. Supported tools process your files locally in your browser.**
> There is no database, no user account, no file storage and no backend. Nothing is uploaded — ever.

## What works today (30 tools — Stages 1 + 2)

| Category | Tools |
|---|---|
| PDF | Merge PDF, Split PDF, JPG to PDF, PDF to JPG, Rotate PDF, Delete PDF Pages, Extract PDF Pages, Add Page Numbers, Add Watermark |
| Image | Image Compressor, Image Resizer, Image Converter (JPG / PNG / WebP), Image Rotation (+ flip), Image Watermark |
| Text | Word Counter, Case Converter (7 styles), Remove Duplicate Lines, Lorem Ipsum Generator, Markdown Previewer |
| Developer | JSON Formatter (+ validation), Base64 Encoder (+ Decoder), URL Encoder (+ Decoder), Hash Generator (SHA-256 / SHA-512 / SHA-1), QR Code Generator, Password Generator |
| Calculators | Percentage Calculator, BMI Calculator, Age Calculator, Discount Calculator, GST Calculator (5 / 12 / 18 / 28%) |

Every other tool from the plan (video, audio, more PDF/image/text/developer tools, social-media tools) is listed on the site as **“Coming soon” with an honest explanation** — never a fake button. Video and audio tools need FFmpeg.wasm (a large in-browser engine) and are planned for a later stage. Social-media downloaders are limited on purpose: Instagram, YouTube and TikTok block browser downloads and their terms forbid them, so we will never claim to download from them.

## How to run it on your computer

You need [Node.js](https://nodejs.org) version 18 or newer installed.

```bash
# 1. Go into the project folder
cd all-in-one-tools-platform

# 2. Install the libraries (only once)
npm install

# 3. Start the website on your computer
npm run dev
```

Then open **http://localhost:3000** in your browser. Press `Ctrl+C` in the terminal to stop it.

To check the production build (the same check used before deploying):

```bash
npm run build
npm run start
```

## How to put it on the internet for free (Vercel)

1. Create a free account at [vercel.com](https://vercel.com) and push this folder to a GitHub repository (or use `vercel` from the command line).
2. In Vercel, click **Add New → Project** and import the repository.
3. Leave all settings as they are (Framework: Next.js, Build Command: `npm run build`). Click **Deploy**.
4. You get a free address like `toolkit.vercel.app`. That is your live site.
5. **Before launch, change two placeholder values:** search the project for `toolkit.example.com` and replace it with your real address (it is used in `app/layout.tsx`, `app/sitemap.ts` and `public/robots.txt`), and replace the placeholder email on the Contact page.

No environment variables, no database and no extra services are needed. That is the whole point.

## How to put it on the internet for free (Cloudflare Pages)

Cloudflare Pages is free for a site like this (unlimited requests on the free plan for static sites, and a free `*.pages.dev` address). The site needs no server, database or Cloudflare bindings — it is only files + a tiny worker that serves them.

**Step 1 — push the code to GitHub first.** The code is not on GitHub yet. Create an empty public repository (for example `all-in-one-tools-platform`), then push this folder to it. Nothing in this project needs a secret to deploy.

**Step 2 — connect it in the Cloudflare dashboard.**
1. Make a free account at [dash.cloudflare.com](https://dash.cloudflare.com) and go to **Workers & Pages → Create → Pages → Connect to Git**.
2. Choose your GitHub repository.
3. Set these exact values:
   - **Framework preset:** Next.js
   - **Build command:** `npx @cloudflare/next-on-pages@1`
   - **Build output directory:** `.vercel/output/static`
   - **Node.js version:** 20 (set `NODE_VERSION` to `20` in Environment variables if asked)
4. Click **Save and Deploy**. You get a free address like `all-in-one-tools-platform.pages.dev`.
5. In the project settings (**Settings → Functions → Compatibility Flags**), add the **`nodejs_compat`** flag for production and preview. The project file `wrangler.toml` already records this flag and the compatibility date, so the setting matches the code.

**Step 3 (optional) — a custom domain.** In the Pages project, go to **Custom domains → Set up a custom domain** and follow the steps. Cloudflare gives free SSL for it.

**Alternative — deploy from your computer instead of Git.** After `npm run pages:build`, run:
```bash
npx wrangler login        # once — opens Cloudflare in your browser to sign in
npm run pages:deploy      # uploads .vercel/output/static to Cloudflare Pages
```

**Useful commands in this project:**
```bash
npm run pages:build      # build the site for Cloudflare Pages (output: .vercel/output/static)
npm run pages:preview    # preview that build locally, the way Cloudflare will serve it
npm run pages:dev        # rebuild automatically while you edit the code
npm run pages:deploy     # upload the built site to Cloudflare Pages
```

**One honest note:** `@cloudflare/next-on-pages` is the adapter this project uses (version 1.13.15 — the newest one that works with Next.js 14.2; the newer 1.13.16 needs Next 14.3 or newer). Cloudflare has marked that adapter as deprecated and now recommends the OpenNext adapter instead, but OpenNext needs Next.js 15, so switching would mean upgrading Next.js first. The current setup is tested and working — see “How it was tested” in the project notes — and can be revisited later if you upgrade Next.js.

## Why files stay local (in simple words)

- A normal tools website sends your file to its server, processes it there, and sends it back. ToolKit never does that.
- The code that merges your PDF or compresses your image runs **inside your own browser**, using JavaScript libraries (`pdf-lib`, `pdfjs-dist`, `browser-image-compression`, the Canvas API).
- Your file lives only in your browser's temporary memory. The download button saves the result straight to your device, and temporary links are cleaned up afterwards.
- “Recently used” and “Favourites” save only tool **names** in your browser's local storage — never file names or contents.

## How to add a new tool (5 steps)

1. **Add it to the list** — open `lib/tools.ts` and add one entry to `TOOLS` with a `slug` (the web address, e.g. `my-tool`), a name, a description, a category and `status: "ready"`.
2. **Build the tool** — create a component in `components/tools/`, e.g. `MyTool.tsx`. Use `FileDropzone` for uploads, `ErrorAlert` / `ProgressBar` / `DownloadResult` from `components/tools/shared.tsx` for feedback, and `downloadBlob` from `lib/download.ts` for the download button.
3. **Put the processing in `lib/`** — file work goes in `lib/pdf.ts`, `lib/image.ts`, `lib/text.ts` or `lib/developer.ts`. Load heavy libraries with `await import(...)` inside the function, so they only download when the tool is used.
4. **Connect it** — add a `case "my-tool": return <MyTool />;` in `components/tools/ToolRunner.tsx`.
5. **Test it** — run `npm run build` and try the tool in your browser with a real file. Only mark it `ready` when it actually works.

## Honest limits (please read)

- **Big files on phones can fail.** A phone browser has little memory. The tools warn about files over 20–50 MB and suggest a desktop browser instead.
- **PDF compression, password protection, video and audio tools are not included yet.** They need bigger in-browser engines. They are marked “Coming soon” rather than faked.
- **Image Rotation, Image Watermark and PDF to JPG were not driven in a real browser yet.** Their code uses the same Canvas / PDF.js helpers as the tested tools, and the pages load (HTTP 200), but a real-file click-through in a browser is still the final check — try them on your phone after deploying.
- **Background removal is not included.** It only works client-side with a large downloaded AI model. It will only be added if a genuinely local model is available — never by uploading your photo.
- **The site address `toolkit.example.com` is a placeholder.** Replace it before launch (see the Vercel steps above).

## Project layout

```
app/                  Pages and routes (homepage, tools/[slug], privacy, terms, about, contact, sitemap)
components/           Header, Footer, ToolCard, FileDropzone, ToolLayout, SearchBar
components/tools/     The 30 working tools + ToolRunner (slug → component)
wrangler.toml         Cloudflare Pages settings (project name, nodejs_compat flag, build output dir)
lib/                  Tool registry (tools.ts), PDF / image / text / developer processing
hooks/                useLocalStorage (favourites + recently used, browser only)
public/               robots.txt, manifest.webmanifest (PWA), icon.svg
```

## Tech used

Next.js 14 (App Router) · TypeScript · React 18 · Tailwind CSS · Lucide icons · pdf-lib · pdfjs-dist · jszip · qrcode · browser-image-compression · Canvas API · Web Crypto (hashes) · @cloudflare/next-on-pages 1.13.15 + Wrangler 3 (Cloudflare Pages hosting).
