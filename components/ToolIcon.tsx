import {
  Code, Combine, Crop, FileType2, FileX2, Hash, ImagePlus, LayoutGrid, Scissors, Signature, Eraser, FileDown, FileImage, FileText, ImageDown, Images, Laugh, Minimize2, Maximize2,
  RotateCw, Scaling, ScanFace, SlidersHorizontal, Stamp, type LucideIcon,
} from "lucide-react";
import { getCategory, getTool, type ToolSlug } from "@/lib/tools";

const ICONS: Record<ToolSlug, LucideIcon> = {
  "compress-image": Minimize2,
  "upscale-image": Maximize2,
  "remove-background": Eraser,
  "meme-generator": Laugh,
  "photo-editor": SlidersHorizontal,
  "resize-image": Scaling,
  "crop-image": Crop,
  "rotate-image": RotateCw,
  "convert-to-png": Images,
  "convert-to-jpg": FileImage,
  "convert-from-jpg": ImageDown,
  "html-to-image": Code,
  "images-to-pdf": FileText,
  "compress-pdf": FileDown,
  "merge-pdf": Combine,
  "split-pdf": Scissors,
  "remove-pages": FileX2,
  "organize-pdf": LayoutGrid,
  "extract-images": Images,
  "jpg-to-pdf": ImagePlus,
  "html-to-pdf": Code,
  "pdf-to-jpg": FileImage,
  "pdf-to-markdown": FileType2,
  "rotate-pdf": RotateCw,
  "page-numbers": Hash,
  "watermark-pdf": Stamp,
  "sign-pdf": Signature,
  "watermark-image": Stamp,
  "blur-image": ScanFace,
};

export function ToolIcon({ slug, size = 48 }: { slug: ToolSlug; size?: number }) {
  const Icon = ICONS[slug];
  const cat = getCategory(getTool(slug)!.category);
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center"
      style={{ width: size, height: size, borderRadius: size * 0.26, background: cat.tint, color: cat.color }}
    >
      <Icon size={size * 0.54} strokeWidth={2} />
    </span>
  );
}
