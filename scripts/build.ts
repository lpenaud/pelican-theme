import { compileSass, watchSass } from "./sass.ts";
import { compileAllTs, watchTs } from "./ts.ts";

async function buildAll() {
  await Promise.all([
    compileSass(),
    compileAllTs(),
  ]);
}

async function watchAll() {
  await buildAll();
  await Promise.all([
    watchSass(),
    watchTs(),
  ]);
}

function usage() {
  const url = import.meta.filename ?? import.meta.url;
  return `Usage: ${url} [COMMAND=build]
=============== COMMANDS =================
  - build   Build the Sass and TypeScript
  - watch   Build and watch the sources
  - help    Print this help
`;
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
    default:
      console.error(usage());
      return 1;
  }
}
