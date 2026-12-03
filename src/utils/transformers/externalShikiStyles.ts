import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

interface HastElement {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastElement[];
}

const CACHE_FILE = join(process.cwd(), "node_modules/.astro/shiki-styles.json");
const styleToClass = new Map<string, string>();
let cacheLoaded = false;

function loadCache(): void {
  if (cacheLoaded) return;
  cacheLoaded = true;
  if (!existsSync(CACHE_FILE)) return;
  try {
    const raw = JSON.parse(readFileSync(CACHE_FILE, "utf8")) as Record<
      string,
      string
    >;
    for (const [style, cls] of Object.entries(raw)) {
      styleToClass.set(style, cls);
    }
  } catch {
    // Ignore corrupt cache; Shiki will repopulate it.
  }
}

function saveCache(): void {
  mkdirSync(dirname(CACHE_FILE), { recursive: true });
  const obj = Object.fromEntries(styleToClass.entries());
  writeFileSync(CACHE_FILE, JSON.stringify(obj, null, 2), "utf8");
}

function registerStyle(rawStyle: string): string {
  loadCache();
  const normalized = rawStyle.trim().replace(/;+$/, "");
  const existing = styleToClass.get(normalized);
  if (existing) return existing;

  const hash = createHash("sha256")
    .update(normalized)
    .digest("hex")
    .slice(0, 8);
  const className = `shiki-s-${hash}`;
  styleToClass.set(normalized, className);
  saveCache();
  return className;
}

function appendClass(node: HastElement, className: string): void {
  const props = (node.properties ??= {});
  const current = props.class ?? props.className;
  if (Array.isArray(current)) {
    if (!current.includes(className)) current.push(className);
    props.class = current;
  } else if (typeof current === "string" && current.trim().length > 0) {
    props.class = `${current} ${className}`;
  } else {
    props.class = className;
  }
  if ("className" in props) {
    delete props.className;
  }
}

function stripInlineStyles(node: HastElement): void {
  if (node.properties && typeof node.properties.style === "string") {
    const rawStyle = node.properties.style.trim();
    if (rawStyle.length > 0) {
      const className = registerStyle(rawStyle);
      appendClass(node, className);
    }
    delete node.properties.style;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      stripInlineStyles(child);
    }
  }
}

export function buildShikiCss(): string {
  loadCache();
  const rules = [...styleToClass.entries()]
    .sort(([, a], [, b]) => a.localeCompare(b))
    .map(([style, cls]) => `.${cls} { ${style}; }`);
  return rules.length > 0 ? rules.join("\n") + "\n" : "/* no shiki styles */\n";
}

export function transformerExternalStyles() {
  return {
    name: "external-shiki-styles",
    root(node: HastElement) {
      stripInlineStyles(node);
    },
  };
}

export function shikiExternalCssIntegration(): AstroIntegration {
  return {
    name: "shiki-external-css",
    hooks: {
      "astro:server:setup": ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (req.url?.split("?")[0] === "/assets/css/shiki.css") {
            res.setHeader("Content-Type", "text/css; charset=utf-8");
            res.end(buildShikiCss());
            return;
          }
          next();
        });
      },
      "astro:build:done": ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const cssPath = join(outDir, "assets", "css", "shiki.css");
        mkdirSync(dirname(cssPath), { recursive: true });
        writeFileSync(cssPath, buildShikiCss(), "utf8");
      },
    },
  };
}
