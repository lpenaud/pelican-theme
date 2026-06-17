import * as stdPath from "@std/path";
import * as fs from "@std/fs";
import * as sass from "sass";
import { BUILD_DIR, IS_DEV } from "./env.ts";
import { mkdirp, olderThan, watchFs, writeTextFile } from "./utils.ts";

const CSS_SRC_DIR = stdPath.resolve("style");

const CSS_BUILD_DIR = stdPath.resolve(BUILD_DIR, "css");

export async function compileSass(): Promise<void> {
  console.log("Compile sass");
  const infile = stdPath.join(CSS_SRC_DIR, "main.scss");
  const outfile = stdPath.join(CSS_BUILD_DIR, "main.css");
  if (!(await olderThan(infile, outfile))) {
    return;
  }
  const { css } = sass.compile(infile, {
    loadPaths: ["node_modules"],
    style: IS_DEV ? "expanded" : "compressed",
    sourceMapIncludeSources: IS_DEV,
  });
  await writeTextFile(outfile, css);
}

export async function watchSass() {
  await compileSass();
  for await (const _path of watchFs(CSS_SRC_DIR, "main.scss")) {
    await compileSass();
  }
}

const PYGMENTIZE_STYLES = [
  "bw",
  "sas",
  "staroffice",
  "xcode",
  "default",
  "monokai",
  "lightbulb",
  "github-dark",
  "rrt",
  "abap",
  "algol",
  "algol_nu",
  "arduino",
  "autumn",
  "borland",
  "colorful",
  "igor",
  "lovelace",
  "murphy",
  "pastie",
  "rainbow_dash",
  "stata-light",
  "trac",
  "vs",
  "emacs",
  "tango",
  "solarized-light",
  "manni",
  "gruvbox-light",
  "friendly",
  "friendly_grayscale",
  "perldoc",
  "paraiso-light",
  "zenburn",
  "nord",
  "material",
  "one-dark",
  "dracula",
  "nord-darker",
  "gruvbox-dark",
  "stata-dark",
  "paraiso-dark",
  "coffee",
  "solarized-dark",
  "native",
  "inkpot",
  "fruity",
  "vim",
] as const;

interface PygmentizeOptions {
  command: string;
  style: typeof PYGMENTIZE_STYLES[number];
  format: "html";
  append: string;
  force: boolean;
}

/**
 * Generate pygments CSS
 * @param path Output path
 * @param options
 */
async function pygmentize(
  path: string,
  options?: Partial<PygmentizeOptions>,
): Promise<void> {
  const { command, append, format, style, force }: PygmentizeOptions = {
    command: "pygmentize",
    append: ".highlight",
    format: "html",
    style: "default",
    force: false,
    ...options,
  };
  if (!force && await fs.exists(path)) {
    return;
  }
  const args = [
    "-S",
    style,
    "-f",
    format,
    "-a",
    append,
  ];
  const builder = new Deno.Command(command, {
    args,
    stderr: "inherit",
    stdout: "piped",
    stdin: "null",
  });
  console.log(command, ...args, ">", path);
  const outfile = await Deno.open(path, {
    create: true,
    write: true,
  });
  const process = builder.spawn();
  const [status] = await Promise.all([
    process.status,
    process.stdout.pipeTo(outfile.writable),
  ]);
  if (!status.success) {
    throw new Error(`${command} exited with ${status.code}`);
  }
}

export async function pygmentizeAll() {
  await mkdirp(CSS_BUILD_DIR);
  await pygmentize(stdPath.join(CSS_BUILD_DIR, "pygments.css"));
}
