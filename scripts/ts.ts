import { bundle } from "@deno/emit";
import * as stdPath from "@std/path";
import { BUILD_DIR, IS_DEV } from "./env.ts";
import { watchFs, writeTextFile } from "./utils.ts";

const JS_SRC_DIR = "src";

const JS_BUILD_DIR = stdPath.join(BUILD_DIR, "js");

const JS_MODULES = ["nav.ts"];

async function compileTs(infile: string): Promise<void> {
  console.log("Bundle '%s'", stdPath.relative(".", infile));
  const { code } = await bundle(infile, {
    compilerOptions: {
      checkJs: false,
      inlineSourceMap: IS_DEV,
    },
    minify: !IS_DEV,
    type: "module",
  });
  const name = stdPath.basename(infile, ".ts");
  const outfile = stdPath.join(JS_BUILD_DIR, `${name}.js`);
  await writeTextFile(outfile, code);
}

export async function compileAllTs() {
  const tasks = JS_MODULES.map((m) => stdPath.join(JS_SRC_DIR, m))
    .map((v) => compileTs(v));
  await Promise.all(tasks);
}

export async function watchTs() {
  for await (const path of watchFs(JS_SRC_DIR, ...JS_MODULES)) {
    await compileTs(path);
  }
}
