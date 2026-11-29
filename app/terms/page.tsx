import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "ToolKit terms of service: free tools, used at your own responsibility, with respect for copyright and the law.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: 29 November 2026</p>

      <Section title="1. The service">
        <p>
          ToolKit is a free, client-side online utility platform. Tools run in your browser on your own device.
          There are no accounts, no subscriptions and no guarantees of availability.
        </p>
      </Section>

      <Section title="2. Your responsibility">
        <p>
          You are responsible for the files you process and for having the right to use them. In particular:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Only process files you own or are authorised to use.</li>
          <li>Only remove a PDF password from a document you own or are authorised to unlock.</li>
          <li>Respect copyright, platform terms of service and the law. Do not use any tool to download, copy or distribute content you do not have the right to.</li>
          <li>Do not use the tools for anything illegal, harmful or deceptive.</li>
        </ul>
      </Section>

      <Section title="3. No warranty">
        <p>
          The tools are provided “as is”, without any warranty. Processing happens on your device, so results
          depend on your browser and hardware. Very large files may fail or run slowly, especially on phones.
          Always keep a backup of important files before processing them.
        </p>
      </Section>

      <Section title="4. Limitation of liability">
        <p>
          To the fullest extent allowed by law, ToolKit is not liable for any loss of data, files or profits
          arising from use of the site. Because files are processed locally, we never hold a copy of your files
          and cannot recover them for you.
        </p>
      </Section>

      <Section title="5. Changes">
        <p>
          Tools may be added, changed or removed at any time. These terms may be updated; the “Last updated”
          date above will change when that happens.
        </p>
      </Section>
    </div>
  );
}
