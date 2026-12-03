import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://tarekfadel.com/",
    title: "TarekFadel.com",
    description:
      "My tiny little slice of the Internet. It may not be much, but it's mine!",
    author: "Tarek Fadel",
    profile: "https://tarekfadel.com/",
    ogImage: "favicon.png",
    lang: "en",
    timezone: "Asia/Dubai",
    dir: "ltr",
  },
  posts: {
    perPage: 10,
    perIndex: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: false,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    {
      name: "github",
      url: "https://github.com/tHeCh0s3n0n3/",
      linkTitle: "Tarek Fadel on GitHub",
    },
    {
      name: "linkedin",
      url: "https://www.linkedin.com/in/tarekfadel/",
      linkTitle: "Tarek Fadel on LinkedIn",
    },
    {
      name: "stackexchange",
      url: "https://stackexchange.com/users/162370/tarek-fadel",
      linkTitle:
        "Profile for Tarek Fadel on Stack Exchange, a network of free, community-driven Q&A sites",
    },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail", url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
