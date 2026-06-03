#!/usr/bin/env -S deno run --allow-read --allow-write --allow-env
import { main } from "../scripts/build.ts";

if (import.meta.main) {
  main(Deno.args.slice());
}
