import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

const EXTENSIONS = ["svg", "png", "webp", "jpg"];

/** Files that ship with the project; used when public/ is not on disk at runtime. */
const SHIPPED_ASSETS: Record<string, string> = {
  "algerie-telecom": "/brand/algerie-telecom.svg",
  mobilis: "/brand/mobilis.svg",
  djezzy: "/brand/djezzy.svg",
  ooredoo: "/brand/ooredoo.svg",
};

/**
 * Returns the public URL of an owner-supplied brand file in public/brand/,
 * or null when that file has not been supplied yet — a logo is never redrawn.
 */
export function brandAsset(base: string): string | null {
  const publicDir = path.join(process.cwd(), "public");
  try {
    if (!fs.existsSync(publicDir)) return SHIPPED_ASSETS[base] ?? null;
    for (const extension of EXTENSIONS) {
      const relative = `brand/${base}.${extension}`;
      if (fs.existsSync(path.join(publicDir, relative))) return `/${relative}`;
    }
    return null;
  } catch {
    return SHIPPED_ASSETS[base] ?? null;
  }
}

export function BrandMark() {
  const found = brandAsset("algerie-telecom");

  if (found) {
    return (
      <span className="brand__mark brand__mark--logo">
        <Image src={found} alt="شعار اتصالات الجزائر" width={112} height={54} unoptimized />
      </span>
    );
  }

  return (
    <span className="brand__mark" aria-hidden="true">
      <span className="brand__mark-glyph">24</span>
    </span>
  );
}

/** Operator logo chip; the operator name is always rendered next to it as text. */
export function OperatorLogo({ name, className }: { name: string; className?: string }) {
  const found = brandAsset(name);
  if (!found) return null;

  return (
    <span className={className ? `operator__logo ${className}` : "operator__logo"}>
      <Image src={found} alt="" aria-hidden width={96} height={48} unoptimized />
    </span>
  );
}
