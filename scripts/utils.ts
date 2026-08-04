import * as stdPath from "@std/path";
import * as fs from "@std/fs";
import { FsWatcher } from "./streams.ts";

export async function tryStat(path: string): Promise<Deno.FileInfo | null> {
  try {
    return await Deno.stat(path);
  } catch (err) {
    if (err instanceof Deno.errors.NotFound) {
      return null;
    }
    throw err;
  }
}

export async function olderThan(p1: string, p2: string): Promise<boolean> {
  const [f1, f2] = await Promise.all([
    Deno.stat(p1),
    tryStat(p2),
  ]);
  if (f2 === null) {
    return true;
  }
  if (f1.mtime === null || f2.mtime === null) {
    return true;
  }
  return f1.mtime > f2.mtime;
}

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

export async function writeIfOlderThan(
  fileref: string,
  outfile: string,
  content: string,
): Promise<void> {
  if (!(await olderThan(fileref, outfile))) {
    return;
  }
  return writeTextFile(outfile, content);
}

export async function* watchFs(dir: string, ...exts: string[]) {
  console.log("Watch '%s'", dir);
  const watcher = new FsWatcher(dir);
  for await (const entries of watcher) {
    for (const [path, kinds] of entries) {
      if (!exts.some((e) => path.endsWith(e))) {
        continue;
      }
      console.log("On %s '%s'", kinds, stdPath.relative(".", path));
      yield path;
    }
  }
}

export async function emptyDir(path: string): Promise<void> {
  console.log("Empty directory '%s'", path);
  await fs.emptyDir(path);
}