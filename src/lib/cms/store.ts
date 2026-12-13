import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { defaults } from "./defaults";
import type { HomeCopy, Lang, SavedContent, SiteContent } from "./types";

const DATA_DIR = process.env.NOCTURNE_DATA_DIR || path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "content.json");

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const str = (value: unknown, fallback: string, max = 600) =>
  typeof value === "string" && value.trim() ? value.slice(0, max) : fallback;

function mergeSection<T extends Record<string, unknown>>(base: T, incoming: unknown): T {
  if (!isObject(incoming)) return base;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) {
    const baseValue = (base as Record<string, unknown>)[key];
    const next = incoming[key];
    if (typeof baseValue === "string") out[key] = str(next, baseValue);
    else if (typeof baseValue === "number") out[key] = typeof next === "number" ? next : baseValue;
    else if (Array.isArray(baseValue)) out[key] = Array.isArray(next) && next.length ? next : baseValue;
    else if (isObject(baseValue)) out[key] = mergeSection(baseValue, next);
  }
  return out as T;
}

export function mergeHome(incoming: unknown, base: HomeCopy = defaults.en): HomeCopy {
  const merged = mergeSection(base as unknown as Record<string, unknown>, incoming) as unknown as HomeCopy;

  // Guard the shapes the layout depends on.
  if (!Array.isArray(merged.stage.chapters) || merged.stage.chapters.length !== base.stage.chapters.length) {
    merged.stage.chapters = base.stage.chapters;
  }
  if (!Array.isArray(merged.menu.courses) || merged.menu.courses.length < 1 || merged.menu.courses.length > 12) {
    merged.menu.courses = base.menu.courses;
  }
  if (!Array.isArray(merged.menu.pairings) || merged.menu.pairings.length !== base.menu.pairings.length) {
    merged.menu.pairings = base.menu.pairings;
  }
  if (!Array.isArray(merged.menu.stats) || merged.menu.stats.length !== base.menu.stats.length) {
    merged.menu.stats = base.menu.stats;
  }
  if (!Array.isArray(merged.chef.body) || merged.chef.body.length === 0) merged.chef.body = base.chef.body;
  return merged;
}

export function readContent(): SavedContent {
  if (!existsSync(FILE)) {
    return { version: 1, updatedAt: new Date(0).toISOString(), content: defaults };
  }
  try {
    const parsed = JSON.parse(readFileSync(FILE, "utf8")) as Partial<SavedContent>;
    const raw: Record<string, unknown> = isObject(parsed.content) ? parsed.content : {};
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date(0).toISOString(),
      content: {
        en: mergeHome(isObject(raw.en) ? raw.en : undefined, defaults.en),
        pt: mergeHome(isObject(raw.pt) ? raw.pt : undefined, defaults.pt),
      },
    };
  } catch {
    return { version: 1, updatedAt: new Date(0).toISOString(), content: defaults };
  }
}

export function getHome(lang: Lang): HomeCopy {
  return readContent().content[lang];
}

export function saveContent(incoming: unknown): SavedContent {
  const raw = isObject(incoming) ? incoming : {};
  const languages = isObject(raw.content) ? raw.content : raw;
  const content: SiteContent = {
    en: mergeHome(isObject(languages) ? languages.en : undefined, defaults.en),
    pt: mergeHome(isObject(languages) ? languages.pt : undefined, defaults.pt),
  };
  const saved: SavedContent = { version: 1, updatedAt: new Date().toISOString(), content };

  mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(saved, null, 2), "utf8");
  renameSync(tmp, FILE);
  return saved;
}

export { FILE as contentFile };
