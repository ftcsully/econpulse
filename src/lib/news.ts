import { XMLParser } from "fast-xml-parser";
import { prisma } from "./prisma";
import { slugify } from "./utils";

type FeedArticle = { title: string; author: string; publishedAt: Date; url: string; excerpt: string; content: string; source: "THE_CONVERSATION" | "VOXEU" };
const feeds = [
  { url: "https://theconversation.com/uk/business/articles.atom", source: "THE_CONVERSATION" as const },
  { url: "https://cepr.org/rss/vox-content", source: "VOXEU" as const }
];
const text = (value: unknown) => typeof value === "string" ? value : value && typeof value === "object" && "#text" in value ? String((value as { "#text": unknown })["#text"]) : "";
const clean = (value: string) => value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").trim();

function parseFeed(xml: string, source: FeedArticle["source"]): FeedArticle[] {
  const parsed = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", cdataPropName: "#text", isArray: (name) => ["entry", "item"].includes(name) }).parse(xml);
  const root = parsed.feed ?? parsed.rss?.channel ?? {};
  const rows = root.entry ?? root.item ?? [];
  return rows.map((row: Record<string, unknown>) => {
    const link = Array.isArray(row.link) ? row.link[0] : row.link;
    const url = text(link) || (link && typeof link === "object" ? String((link as Record<string, unknown>)["@_href"] ?? "") : "");
    const content = clean(text(row.content) || text(row["content:encoded"]) || text(row.description));
    const authorValue = row.author && typeof row.author === "object" ? text((row.author as Record<string, unknown>).name) : text(row.author) || text(row.creator);
    const dateText = text(row.updated) || text(row.pubDate);
    return { title: clean(text(row.title)), author: authorValue || "Editorial team", publishedAt: dateText ? new Date(dateText) : new Date(), url, excerpt: content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 280), content, source };
  }).filter((article: FeedArticle) => article.title && article.url);
}

async function createQuiz(article: FeedArticle) {
  const fallback = { question: "Which concept is most central to this article?", options: ["Opportunity cost", "Comparative advantage", "The circular flow of income", "Price discrimination"], correctIndex: 0, explanation: "Opportunity cost is the value of the next-best alternative forgone when a choice is made. It helps economists compare the trade-offs described in the article." };
  if (!process.env.OPENAI_API_KEY) return fallback;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: JSON.stringify({ model: "gpt-4o-mini", temperature: 0.2, response_format: { type: "json_schema", json_schema: { name: "economics_mcq", strict: true, schema: { type: "object", properties: { question: { type: "string" }, options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 }, correctIndex: { type: "integer", minimum: 0, maximum: 3 }, explanation: { type: "string" } }, required: ["question", "options", "correctIndex", "explanation"], additionalProperties: false } } }, messages: [{ role: "system", content: "Create one rigorous but accessible university/A-level economics MCQ from the supplied article. Explain the answer in exactly two concise sentences." }, { role: "user", content: `Title: ${article.title}\nExcerpt: ${article.excerpt}\nContent: ${article.content.slice(0, 6000)}` }] }) });
    const data = await response.json();
    return JSON.parse(data.choices?.[0]?.message?.content ?? "");
  } catch { return fallback; }
}

export async function syncNews() {
  const results = await Promise.all(feeds.map(async (feed) => { const response = await fetch(feed.url, { next: { revalidate: 0 }, headers: { "User-Agent": "EconPulse/1.0" } }); if (!response.ok) throw new Error(`Feed failed: ${feed.url}`); return parseFeed(await response.text(), feed.source); }));
  let imported = 0;
  for (const article of results.flat().slice(0, 30)) {
    const existing = await prisma.article.findUnique({ where: { originalUrl: article.url } });
    if (existing) continue;
    const quiz = await createQuiz(article);
    await prisma.article.create({ data: { slug: `${slugify(article.title)}-${Date.now().toString(36)}`, title: article.title, author: article.author, publishedAt: article.publishedAt, originalUrl: article.url, source: article.source, excerpt: article.excerpt, content: article.content, quiz: { create: { question: quiz.question, options: quiz.options, correctIndex: quiz.correctIndex, explanation: quiz.explanation } } } });
    imported++;
  }
  return imported;
}
