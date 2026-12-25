import { readFileSync, readdirSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Preserve original notice bytes, including whitespace, after HTML minification.
// The non-executable block travels with index.html when copied out of the ZIP.
const standaloneNotices: Plugin = {
  name: "standalone-notices",
  enforce: "post",
  generateBundle: {
    order: "post",
    handler(_, bundle) {
      const page = bundle["index.html"];
      if (page?.type !== "asset" || typeof page.source !== "string") {
        this.error("Missing standalone HTML entry");
      }
      const notices = readdirSync("public/licenses")
        .sort()
        .map((name) => {
          const body = readFileSync("public/licenses/" + name, "utf8");
          if (/<\/script/i.test(body)) this.error("Unsafe notice " + name);
          return "=== " + name + " ===\n" + body;
        })
        .join("\n\n");
      const end = page.source.lastIndexOf("</body>");
      if (end < 0) this.error("Missing HTML body");
      page.source =
        page.source.slice(0, end) +
        '<script type="text/plain" id="third-party-notices">\n' +
        notices +
        "\n</script>\n" +
        page.source.slice(end);
    },
  },
};
export default defineConfig({
  base: "./",
  plugins: [viteSingleFile(), standaloneNotices],
  build: { target: "es2020", chunkSizeWarningLimit: 2600 },
});
