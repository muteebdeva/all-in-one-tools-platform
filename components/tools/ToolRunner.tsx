"use client";

import { MergePdfTool, SplitPdfTool, JpgToPdfTool, PdfToJpgTool, RotatePdfTool, DeletePdfPagesTool, ExtractPdfPagesTool, AddPageNumbersTool, AddWatermarkTool } from "@/components/tools/PdfTools";
import { ImageCompressorTool, ImageResizerTool, ImageConverterTool, ImageRotationTool, ImageWatermarkTool } from "@/components/tools/ImageTools";
import { WordCounterTool, CaseConverterTool, RemoveDuplicateLinesTool, LoremIpsumTool, MarkdownPreviewerTool } from "@/components/tools/TextTools";
import { JsonFormatterTool, Base64Tool, QrCodeTool, PasswordGeneratorTool, UrlEncoderTool, HashGeneratorTool } from "@/components/tools/DevTools";
import { PercentageCalculatorTool, BmiCalculatorTool, AgeCalculatorTool, DiscountCalculatorTool, GstCalculatorTool } from "@/components/tools/CalcTools";

/** Maps a ready tool slug to its working component. */
export default function ToolRunner({ slug }: { slug: string }) {
  switch (slug) {
    case "merge-pdf":
      return <MergePdfTool />;
    case "split-pdf":
      return <SplitPdfTool />;
    case "jpg-to-pdf":
      return <JpgToPdfTool />;
    case "pdf-to-jpg":
      return <PdfToJpgTool />;
    case "rotate-pdf":
      return <RotatePdfTool />;
    case "delete-pdf-pages":
      return <DeletePdfPagesTool />;
    case "extract-pdf-pages":
      return <ExtractPdfPagesTool />;
    case "add-page-numbers":
      return <AddPageNumbersTool />;
    case "add-watermark":
      return <AddWatermarkTool />;
    case "image-compressor":
      return <ImageCompressorTool />;
    case "image-resizer":
      return <ImageResizerTool />;
    case "image-converter":
      return <ImageConverterTool />;
    case "image-rotation":
      return <ImageRotationTool />;
    case "image-watermark":
      return <ImageWatermarkTool />;
    case "word-counter":
      return <WordCounterTool />;
    case "case-converter":
      return <CaseConverterTool />;
    case "remove-duplicate-lines":
      return <RemoveDuplicateLinesTool />;
    case "lorem-ipsum-generator":
      return <LoremIpsumTool />;
    case "markdown-previewer":
      return <MarkdownPreviewerTool />;
    case "json-formatter":
      return <JsonFormatterTool />;
    case "base64-encoder":
      return <Base64Tool />;
    case "url-encoder":
      return <UrlEncoderTool />;
    case "hash-generator":
      return <HashGeneratorTool />;
    case "qr-code-generator":
      return <QrCodeTool />;
    case "password-generator":
      return <PasswordGeneratorTool />;
    case "percentage-calculator":
      return <PercentageCalculatorTool />;
    case "bmi-calculator":
      return <BmiCalculatorTool />;
    case "age-calculator":
      return <AgeCalculatorTool />;
    case "discount-calculator":
      return <DiscountCalculatorTool />;
    case "gst-calculator":
      return <GstCalculatorTool />;
    default:
      return null;
  }
}
