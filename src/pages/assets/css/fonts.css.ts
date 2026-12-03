import type { APIRoute } from "astro";
import { fontData } from "astro:assets";

export const GET: APIRoute = () => {
  const entries = fontData["--font-google-sans-code"] ?? [];

  const rules = entries.map(entry => {
    const srcList = entry.src
      .map(file =>
        file.format
          ? `url("${file.url}") format("${file.format}")`
          : `url("${file.url}")`
      )
      .join(", ");

    const lines = [
      `font-family: "Google Sans Code";`,
      `src: ${srcList};`,
      `font-display: swap;`,
    ];

    if (entry.weight) lines.push(`font-weight: ${entry.weight};`);
    if (entry.style) lines.push(`font-style: ${entry.style};`);

    return `@font-face {\n  ${lines.join("\n  ")}\n}`;
  });

  rules.push(
    `:root {\n  --font-google-sans-code: "Google Sans Code", monospace;\n}`
  );

  return new Response(rules.join("\n\n") + "\n", {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
    },
  });
};
