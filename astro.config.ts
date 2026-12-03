import {
  defineConfig,
  envField,
  fontProviders,
  svgoOptimizer,
} from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import rehypeCallouts from "rehype-callouts";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import {
  shikiExternalCssIntegration,
  transformerExternalStyles,
} from "./src/utils/transformers/externalShikiStyles";
import { rehypeTableWrapper } from "./src/utils/rehypeTableWrapper";
import config from "./astro-paper.config";

function assetFileNames(assetInfo: { names?: string[] }) {
  const rawName = assetInfo.names?.[0] ?? "";
  const ext = rawName.split(".").pop()?.toLowerCase() ?? "";
  const baseName = rawName.includes("@_@") ? rawName.split("@_@")[0] : "[name]";

  if (ext === "css") return `assets/css/${baseName}.[hash][extname]`;
  if (
    ["png", "jpg", "jpeg", "webp", "avif", "gif", "svg", "ico"].includes(ext)
  ) {
    return `assets/images/${baseName}.[hash][extname]`;
  }
  if (["woff", "woff2", "ttf", "otf", "eot"].includes(ext)) {
    return `assets/fonts/${baseName}.[hash][extname]`;
  }
  return `assets/${baseName}.[hash][extname]`;
}

export default defineConfig({
  site: config.site.url,
  build: {
    assets: "assets",
    inlineStylesheets: "never",
  },
  integrations: [
    mdx(),
    sitemap({
      filter: page =>
        config.features?.showArchives !== false || !/\/archives\/?$/.test(page),
    }),
    shikiExternalCssIntegration(),
  ],
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeHeadingIds, rehypeCallouts, rehypeTableWrapper],
    }),
    shikiConfig: {
      themes: { light: "min-light", dark: "night-owl" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
        transformerExternalStyles(),
      ],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      assetsInlineLimit: 0,
      rolldownOptions: {
        output: {
          assetFileNames,
        },
      },
    },
    environments: {
      client: {
        build: {
          assetsInlineLimit: 0,
          rolldownOptions: {
            output: {
              entryFileNames: "assets/js/[name].[hash].js",
              chunkFileNames: "assets/js/[name].[hash].js",
              assetFileNames,
            },
          },
        },
      },
    },
  },
  fonts: [
    {
      name: "Google Sans Code",
      cssVariable: "--font-google-sans-code",
      provider: fontProviders.google(),
      fallbacks: ["monospace"],
      weights: [300, 400, 500, 600, 700],
      styles: ["normal", "italic"],
      formats: ["woff", "ttf"],
    },
  ],
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
  experimental: {
    svgOptimizer: svgoOptimizer(),
  },
});
