// System item types. Keeps UI, seed data and routing in sync.
export const SYSTEM_ITEM_TYPES = [
  { name: "snippet", slug: "snippets", contentType: "TEXT", color: "#3b82f6", icon: "Code", pro: false },
  { name: "prompt", slug: "prompts", contentType: "TEXT", color: "#8b5cf6", icon: "Sparkles", pro: false },
  { name: "command", slug: "commands", contentType: "TEXT", color: "#f97316", icon: "Terminal", pro: false },
  { name: "note", slug: "notes", contentType: "TEXT", color: "#fde047", icon: "StickyNote", pro: false },
  { name: "link", slug: "links", contentType: "URL", color: "#10b981", icon: "Link", pro: false },
  { name: "file", slug: "files", contentType: "FILE", color: "#6b7280", icon: "File", pro: true },
  { name: "image", slug: "images", contentType: "FILE", color: "#ec4899", icon: "Image", pro: true },
] as const;
