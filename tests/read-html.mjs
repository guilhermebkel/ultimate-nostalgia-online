import { readFileSync } from "node:fs";

export const normalizeHtml = (html) =>
  html
    // Why: React writes void tags with a slash, empty attributes as ="" and a few attribute names in camelCase; the tests compare the plain HTML form.
    .replaceAll("/>", ">")
    .replaceAll('=""', "")
    .replaceAll("hrefLang=", "hreflang=")
    .replaceAll("dateTime=", "datetime=")
    .replaceAll("charSet=", "charset=")
    .replaceAll("tabIndex=", "tabindex=");

export const readFile = (url) => {
  const text = readFileSync(url, "utf8");
  return String(url).endsWith(".html") ? normalizeHtml(text) : text;
};
