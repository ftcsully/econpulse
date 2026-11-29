export const sourceLabel = (source: "THE_CONVERSATION" | "VOXEU") => source === "THE_CONVERSATION" ? "The Conversation" : "VoxEU";
export const formatDate = (date: Date | string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(date));
export const readingTime = (text: string) => `${Math.max(2, Math.ceil(text.replace(/<[^>]*>/g, " ").split(/\s+/).length / 220))} min read`;
export const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 90);
