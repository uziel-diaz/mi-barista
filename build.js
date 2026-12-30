const fs = require("node:fs");
const catalog = require("./alexa/lambda/catalog.json");
const template = fs.readFileSync("web/template.html", "utf8");
const html = template.replace("CATALOG_PLACEHOLDER", () =>
  JSON.stringify(catalog).replaceAll("<", "\\u003c"),
);
if (html === template) throw Error("Missing catalog placeholder");
fs.writeFileSync("index.html", html);
