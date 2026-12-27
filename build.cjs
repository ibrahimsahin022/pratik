require("fs").mkdirSync("dist", { recursive: true });
const fs = require("fs"),
  read = (p) => fs.readFileSync(p, "utf8").replace(/^\ufeff/, "");
let js = require("esbuild").buildSync({
  entryPoints: ["app.js"],
  bundle: true,
  platform: "browser",
  minify: true,
  write: false,
}).outputFiles[0].text;
let html = read("page.html")
  .replace("BUNDLE", () => js.replace(/<\/script/gi, "<\\/script"))
  .replace(/FONT(latin[-a-z]*)/g, (_, t) =>
    fs
      .readFileSync(
        "node_modules/@fontsource-variable/manrope/files/manrope-" +
          t +
          "-wght-normal.woff2",
      )
      .toString("base64"),
  )
  .replace(/ICON([a-z0-9-]+)/g, (_, i) =>
    read("node_modules/lucide-static/icons/" + i + ".svg")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\s+/g, " "),
  );
let licenses = [
  "jsbarcode",
  "tesseract.js",
  "tesseract.js-core",
  "@tesseract.js-data/tur",
  "bmp-js",
  "zlibjs",
  "idb-keyval",
  "wasm-feature-detect",
  "is-url",
  "diff",
  "jsqr",
  "pdf-lib",
  "@pdf-lib/standard-fonts",
  "@pdf-lib/upng",
  "pako",
  "tslib",
  "fflate",
  "qrcode",
  "dijkstrajs",
  "papaparse",
  "@fontsource-variable/manrope",
  "lucide-static",
]
  .map((n) => {
    let d = "node_modules/" + n + "/";
    let f = fs.readdirSync(d).find((x) => /^license/i.test(x));
    return n + "\n" + (f ? read(d + f) : "");
  })
  .join("\n\n");
html = html.replace("LICENSES", () =>
  licenses.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
);
let worker =
  read("node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js") +
  "\n;self.TesseractCore=TesseractCore;\n" +
  read("node_modules/tesseract.js/dist/worker.min.js");
let language = fs.readFileSync(
  "node_modules/@tesseract.js-data/tur/4.0.0_best_int/tur.traineddata.gz",
);
require("zlib").gunzipSync(language);
html = html.replace(
  "<script>",
  () =>
    '<script id="engine" type="text/plain">' +
    worker.replace(/<\/script/gi, "<\\/script") +
    '</script><script id="language" type="text/plain">' +
    language.toString("base64") +
    "</script><script>",
);
for (let path of ["dist/index.html", "dist/Pratik.html"])
  fs.writeFileSync(path, html);
