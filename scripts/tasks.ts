import { compileSass, pygmentizeAll, watchSass } from "./css.ts";
import { bundleAll, watchTs } from "./js.ts";
import { emptyDir } from "./utils.ts";
import { BUILD_DIR } from "./env.ts";

async function buildAll() {
  await Promise.all([
    pygmentizeAll(),
    compileSass(),
    bundleAll(),
  ]);
}

async function watchAll() {
  await Promise.all([
    pygmentizeAll(),
    watchSass(),
    watchTs(),
  ]);
}

function usage() {
  const url = import.meta.filename ?? import.meta.url;
  return `Usage: ${url} [COMMAND=build]
=============== COMMANDS =================
  - build   Build the Sass and TypeScript
  - watch   Dev mode
  - help    Print this help
  - clean   Clean output dirs.
`;
}

async function clean(): Promise<void> {
  await emptyDir(BUILD_DIR);
}

export async function main(args: string[]): Promise<number> {
  switch (args.shift()) {
    case undefined:
    case "build":
      await buildAll();
      return 0;
    case "watch":
      await watchAll();
      return 0;
    case "help":
      console.log(usage());
      return 0;
    case "clean":
      await clean();
      return 0;
    default:
      console.error(usage());
      return 1;
  }
}
