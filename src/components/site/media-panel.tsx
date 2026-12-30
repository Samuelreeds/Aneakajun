import Image from "next/image";

const TINTS = ["#f5f5f5", "#efefef", "#f2f2f2", "#ebebeb", "#f7f7f7", "#eeeeee"];

function initials(name: string) {
  const parts = name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/**
 * Image area of a listing card: the uploaded photo/logo, or a tinted panel
 * with initials until one is uploaded (never a fake stock image).
 */
export function MediaPanel({
  src,
  name,
  alt,
  sizes,
  className = "",
  fit = "cover",
  dark = false,
}: {
  src: string | null;
  name: string;
  alt?: string;
  sizes: string;
  className?: string;
  fit?: "cover" | "contain";
  dark?: boolean;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${fit === "contain" ? "bg-white" : "bg-canvas"} ${className}`}>
        <Image
          src={src}
          alt={alt ?? name}
          fill
          sizes={sizes}
          className={fit === "contain" ? "object-contain p-6" : "object-cover"}
        />
      </div>
    );
  }
  const tint = TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  return (
    <div
      aria-hidden="true"
      className={`relative grid place-items-center overflow-hidden ${className}`}
      style={{ background: dark ? "#171717" : tint }}
    >
      <span className={`text-4xl font-semibold tracking-[-0.02em] ${dark ? "text-white/25" : "text-black/20"}`}>
        {initials(name)}
      </span>
    </div>
  );
}
