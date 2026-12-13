import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function htmlPartials() {
  const partialsDir = resolve("src/partials");
  const criticalHead =
    '<meta name="color-scheme" content="dark" />\n' +
    '    <style>html,body{background:#000;color:#fff}</style>';

  function markCurrentNav(header, page) {
    const target = page === "index" ? null : `${page}.html`;
    if (!target) return header;
    return header.replace(
      new RegExp(`(<a\\b[^>]*\\bhref="${target.replace(".", "\\.")}")([^>]*>)`),
      '$1 aria-current="page"$2',
    );
  }

  return {
    name: "html-partials",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const rawPath = (ctx.path || ctx.filename || "index.html")
          .replace(/\\/g, "/")
          .split("/")
          .pop()
          .replace(/\.html$/, "");
        const page = (rawPath || "index").toLowerCase();
        const header = markCurrentNav(
          readFileSync(resolve(partialsDir, "header.html"), "utf8"),
          page,
        );
        const footer = readFileSync(resolve(partialsDir, "footer.html"), "utf8");
        return html
          .replace("<meta name=\"theme-color\" content=\"#000000\" />", `${criticalHead}\n    <meta name="theme-color" content="#000000" />`)
          .replace("<!-- HEADER -->", header)
          .replace("<!-- FOOTER -->", footer);
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(partialsDir)) {
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [htmlPartials()],
  server: {
    host: "127.0.0.1",
    port: 5174,
    strictPort: true,
    allowedHosts: ["mighty-fox.taildb4ed8.ts.net"],
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve("index.html"),
        tjanster: resolve("tjanster.html"),
        utbildning: resolve("utbildning.html"),
        lar: resolve("lar-dig-om-brandskydd.html"),
        om: resolve("om-bsa.html"),
        kontakt: resolve("kontakt.html"),
        kvalitet: resolve("kvalitetspolicy.html"),
        miljo: resolve("miljopolicy.html"),
        arbetsmiljo: resolve("arbetsmiljopolicy.html"),
        integritet: resolve("integritetspolicy.html"),
      },
    },
  },
});
