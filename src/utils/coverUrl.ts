export interface CoverInput {
  id?: string | number | null;
  slug?: string | null;
  title?: string | null;
  courseCode?: string | null;
  department?: string | null;
  existingCoverUrl?: string | null;
  /** Optional ImageKit base URL or endpoint, e.g. "https://ik.imagekit.io/your_id" */
  imagekitEndpoint?: string | null;
  /** Optional preset cover paths/slugs under ImageKit, e.g. ["/covers/academic-1.jpg", ...] */
  coverPresets?: string[];
}

const DEFAULT_COVER_PRESETS = [
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6",
  "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794",
  "https://images.unsplash.com/photo-1532012197267-da84d127e765",
  "https://images.unsplash.com/photo-1481627834876-b7833e8f5570",
  "https://images.unsplash.com/photo-1507842217343-583bb7270b66",
  "https://images.unsplash.com/photo-1516979187457-637abb4f9353",
  "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
  "https://images.unsplash.com/photo-1521587760476-6c12a4b040da",
  "https://images.unsplash.com/photo-1519682337058-a94d519337bc",
  "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c",
];

// FNV-1a 32-bit hash for clean, deterministic distribution across strings
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function normalizePath(path: string): string {
  return path.trim().replace(/^\/+|\/+$/g, "");
}

function normalizeEndpoint(endpoint?: string | null): string | null {
  if (!endpoint) return null;
  const cleaned = endpoint.trim().replace(/\/+$/, "");
  return cleaned.length > 0 ? cleaned : null;
}

function isUsableCustomUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === "#") return false;
  if (trimmed.startsWith("data:image/svg+xml")) return false;
  if (trimmed.includes("picsum.photos/seed/")) return false;
  if (trimmed.startsWith("/api/covers/")) return false;
  return true;
}

export function resolveMaterialCoverUrl(input: CoverInput): string {
  if (isUsableCustomUrl(input.existingCoverUrl)) {
    return input.existingCoverUrl!.trim();
  }

  const seedSource = [
    input.id ?? "",
    input.slug ?? "",
    input.courseCode ?? "",
    input.title ?? "",
    input.department ?? "",
  ]
    .map((part) => String(part).trim().toLowerCase())
    .filter(Boolean)
    .join("|");

  const presets =
    input.coverPresets && input.coverPresets.length > 0
      ? input.coverPresets.map(normalizePath).filter(Boolean)
      : DEFAULT_COVER_PRESETS;

  const hash = hashString(seedSource || "dlcf-elibrary-default");
  const preset = presets[hash % presets.length];

  if (/^https?:\/\//i.test(preset)) {
    return preset;
  }

  const endpoint = normalizeEndpoint(input.imagekitEndpoint);
  if (endpoint) {
    return `${endpoint}/${preset}`;
  }

  return `/${preset}`;
}
