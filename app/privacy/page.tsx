import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "ToolKit privacy policy: no accounts, no database, no file uploads. Your files stay on your device.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: 29 November 2026</p>

      <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm leading-relaxed text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
        <strong>The short version:</strong> Your files stay on your device. Supported tools process your files
        locally in your browser. ToolKit has no database, no user accounts and no file storage — so we cannot see,
        keep or share your files, because we never receive them.
      </div>

      <Section title="1. What we do not collect">
        <p>
          ToolKit does not ask you to register, sign in or provide personal information. We do not upload your
          files to any server, we do not store your documents, images or text, and we do not track the contents
          of the files you process. File names and file contents are never sent to analytics.
        </p>
      </Section>

      <Section title="2. How processing works">
        <p>
          When you use a tool, the work happens in your own browser using JavaScript and browser APIs
          (for example pdf-lib for PDFs and the Canvas API for images). Processed files live only in your
          browser&apos;s temporary memory. When you download a result, it is saved directly to your device.
          Temporary object URLs and file references are cleaned up when you finish or start over.
        </p>
      </Section>

      <Section title="3. What is stored on your device">
        <p>
          Only two small preferences are saved in your browser&apos;s local storage: your light/dark theme choice,
          and the names (not contents) of tools you recently used or marked as favourites. You can clear these at
          any time by clearing your browser&apos;s site data. Nothing is synced to a server.
        </p>
      </Section>

      <Section title="4. Tools with honest limits">
        <p>
          Some tools cannot work entirely in the browser yet — for example video and audio tools, which need a
          large processing engine (FFmpeg.wasm), and social-media downloaders, which platforms block. Those tools
          are clearly marked “Coming soon” with an explanation. We will never secretly upload a file to make a
          tool work, and we will never claim a tool works for a platform that forbids it.
        </p>
      </Section>

      <Section title="5. Third-party services">
        <p>
          ToolKit does not embed advertising or third-party trackers for file contents. If the site is hosted on
          a platform such as Vercel, that host may collect basic, anonymous server logs (for example pages visited
          and approximate region) as part of normal web hosting. Those logs never include your files.
        </p>
      </Section>

      <Section title="6. Children">
        <p>
          ToolKit is a general-purpose utility site. It collects no personal information from anyone, including
          children, because it collects no personal information at all.
        </p>
      </Section>

      <Section title="7. Changes to this policy">
        <p>
          If this policy changes, the “Last updated” date above will change. Because the service stores nothing
          about you, there is no account to notify — please check this page occasionally.
        </p>
      </Section>

      <Section title="8. Contact">
        <p>
          Questions about privacy? See the <a href="/contact" className="text-indigo-600 underline">Contact page</a>.
        </p>
      </Section>
    </div>
  );
}
