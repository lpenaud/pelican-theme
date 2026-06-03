import * as stdPath from "@std/path";
import * as sass from "sass";
import { BUILD_DIR, IS_DEV } from "./env.ts";
import { watchFs, writeTextFile } from "./utils.ts";

const CSS_SRC_DIR = "style";

const CSS_BUILD_DIR = stdPath.join(BUILD_DIR, "css");

export async function compileSass(): Promise<void> {
  console.log("Compile sass");
  const { css } = sass.compile("style/main.scss", {
    loadPaths: ["node_modules"],
    style: IS_DEV ? "expanded" : "compressed",
    sourceMapIncludeSources: IS_DEV,
  });
  const outfile = stdPath.join(CSS_BUILD_DIR, "main.css");
  await writeTextFile(outfile, css);
}

export async function watchSass() {
  for await (const _path of watchFs(CSS_SRC_DIR, "main.scss")) {
    await compileSass();
  }
}
