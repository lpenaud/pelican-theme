import * as stdPath from "@std/path";
import { FsWatcher } from "./streams.ts";
import { BUILD_DIR } from "./env.ts";

export async function mkdirp(path: string): Promise<void> {
  console.log("mkdir -p '%s'", path);
  await Deno.mkdir(path, {
    recursive: true,
  });
}

export async function writeTextFile(
  path: string,
  content: string,
): Promise<void> {
  await mkdirp(stdPath.dirname(path));
  console.log("Write '%s'", path);
  await Deno.writeTextFile(path, content);
}

export async function* watchFs(dir: string, ...exts: string[]) {
  console.log("Watch '%s'", dir);
  const watcher = new FsWatcher(dir);
  for await (const entries of watcher) {
    for (const [path, kind] of entries) {
      if (!exts.some((e) => path.endsWith(e))) {
        continue;
      }
      console.log("On %s '%s'", kind, stdPath.relative(".", path));
      yield path;
    }
  }
}
