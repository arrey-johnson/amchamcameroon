/**
 * Next.js 15 reads a file extension off every Google Fonts URL and crashes
 * when Google returns an extensionless /l/font?kit= address (next.js#99114).
 * The file is still WOFF2. Apply the same fallback the Next 16 loader uses,
 * before `next build` or `next dev` starts. Safe to run more than once.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const loaderPath = path.join(
  root,
  "node_modules",
  "next",
  "dist",
  "compiled",
  "@next",
  "font",
  "dist",
  "google",
  "loader.js",
);

const crash = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const fixed = `const extMatch = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl.split(/[?#]/, 1)[0]);
            const ext = extMatch ? extMatch[1] : "woff2";`;

if (!fs.existsSync(loaderPath)) {
  console.warn("[patch-next-font] next font loader not found; skipping");
} else {
  const source = fs.readFileSync(loaderPath, "utf8");
  if (source.includes(crash)) {
    fs.writeFileSync(loaderPath, source.replace(crash, fixed));
    console.log("[patch-next-font] Google font loader accepts extensionless URLs");
  } else if (!source.includes('extMatch ? extMatch[1] : "woff2"')) {
    console.warn(
      "[patch-next-font] loader.js changed shape; the extensionless-URL crash may be back",
    );
  }
}
