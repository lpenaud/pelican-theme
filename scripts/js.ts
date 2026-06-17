// FIMXE: Use esbuild insteand of depreciated @deno/emit.
import { bundle, transpile } from "@deno/emit";
import * as stdPath from "@std/path";
import { BUILD_DIR } from "./env.ts";
import { watchFs, writeIfOlderThan, writeTextFile } from "./utils.ts";

const TS_SRC_DIR = stdPath.resolve("src");

const MODULES = ["nav.ts"]
  .map((m) => stdPath.join(TS_SRC_DIR, m));

const JS_BUILD_DIR = stdPath.resolve(BUILD_DIR, "js");

/**
 * @param mainFile Absolute path
 */
async function compileTs(mainFile: string): Promise<void> {
  console.log("Compile '%s'", mainFile);
  const map = await transpile(mainFile);
  const tasks: Promise<void>[] = [];
  for (const [url, content] of map) {
    const infile = stdPath.fromFileUrl(url);
    const p = stdPath.parse(infile);
    const indir = stdPath.common([
      p.dir,
      mainFile,
    ]);
    const path = stdPath.relative(indir, p.dir);
    const outfile = stdPath.join(
      JS_BUILD_DIR,
      path,
      `${p.name}.mjs`,
    );
    // FIXME: Transpile doesn't change import statements.
    const fixImports = content.replaceAll(/^import.*/gm, (s) => s.replace(".ts", ".mjs"));
    tasks.push(writeIfOlderThan(infile, outfile, fixImports));
  }
  await Promise.all(tasks);
}

export async function compileAllTs() {
  await Promise.all(MODULES.map((m) => compileTs(m)));
}

export async function watchTs() {
  await compileAllTs();
  for await (const path of watchFs(TS_SRC_DIR, ".ts")) {
    await compileTs(path);
  }
}

export async function bundleTs(mainFile: string): Promise<void> {
  console.log(`Bundle '%s'`, mainFile);
  const { code } = await bundle(mainFile, {
    minify: true,
    type: "module",
  });
  const { name } = stdPath.parse(mainFile);
  const outfile = stdPath.join(JS_BUILD_DIR, `${name}.js`);
  await writeTextFile(outfile, code);
}

export async function bundleAll() {
  await Promise.all(MODULES.map((m) => bundleTs(m)));
}
