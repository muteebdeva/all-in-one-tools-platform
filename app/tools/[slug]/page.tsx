import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOLS, getTool } from "@/lib/tools";
import ToolLayout from "@/components/ToolLayout";
import ToolRunner from "@/components/tools/ToolRunner";
import ComingSoon from "@/components/ComingSoon";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const tool = getTool(params.slug);
  if (!tool) return { title: "Tool not found" };
  return {
    title: `${tool.name} — Free Online Tool`,
    description: `${tool.description} Free, no sign-up. Your files stay on your device — processed locally in your browser.`,
    openGraph: {
      title: `${tool.name} | ToolKit`,
      description: tool.description,
      type: "website",
    },
  };
}

export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = getTool(params.slug);
  if (!tool) notFound();

  if (tool.status !== "ready") {
    return <ComingSoon tool={tool} />;
  }

  return (
    <ToolLayout tool={tool}>
      <ToolRunner slug={tool.slug} />
    </ToolLayout>
  );
}
