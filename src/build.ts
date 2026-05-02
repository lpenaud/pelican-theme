import * as sass from "sass";
import * as stdPath from "@std/path";
import { BUILD_DIR, IS_DEV } from "./env.ts";

async function mkdirp(path: string): Promise<void> {
  console.log(`mkdir -p '${path}'`);
  await Deno.mkdir(path, {
    recursive: true,
  });
}

async function compileSass(): Promise<void> {
  console.log("Compile sass");
  const { css } = sass.compile("style/main.scss", {
    loadPaths: ["node_modules"],
    style: IS_DEV ? "expanded" : "compressed",
    sourceMapIncludeSources: IS_DEV,
  })
  const outfile = stdPath.join(BUILD_DIR, "css", "main.css");
  await mkdirp(stdPath.dirname(outfile));
  await Deno.writeTextFile(outfile, css);
}

export async function buildAll() {
  await compileSass();
}
