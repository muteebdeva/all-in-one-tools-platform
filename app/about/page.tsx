import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About ToolKit",
  description: "About ToolKit — a free, privacy-first collection of online tools that run entirely in your browser.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About ToolKit</h1>
      <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
        ToolKit is a free all-in-one online tools platform. It started from a simple frustration: most “free”
        online tools ask you to create an account, then upload your private files to a server you cannot see,
        then make you wait — and sometimes keep a copy.
      </p>
      <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
        ToolKit does the opposite. Every supported tool runs entirely in your browser, on your own device, using
        JavaScript and browser APIs. Your files never leave your device, there is no database, no account and no
        storage. When you are done, you download the result and the temporary data is cleaned up.
      </p>
      <h2 className="mt-8 text-xl font-bold">What you can do here</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <li>PDF tools — merge, split, convert to and from JPG.</li>
        <li>Image tools — compress, resize and convert JPG, PNG and WebP.</li>
        <li>Text tools — count words and convert between seven case styles.</li>
        <li>Developer tools — format JSON, encode Base64, generate QR codes and strong passwords.</li>
        <li>Calculators — percentages and BMI, with more on the way.</li>
      </ul>
      <h2 className="mt-8 text-xl font-bold">What we will not do</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        We will not add a tool that secretly uploads your files, and we will not claim a tool works when it
        does not. Tools that are not ready yet say so honestly on their own page, with the reason. Video, audio
        and social-media tools are the next stage — only when they can run locally, or not at all.
      </p>
      <p className="mt-8">
        <Link href="/contact" className="font-semibold text-indigo-600 hover:underline">Get in touch →</Link>
      </p>
    </div>
  );
}
