#!/usr/bin/env -S deno run --allow-read --allow-write --allow-env --allow-run
import { main } from "../scripts/tasks.ts";

if (import.meta.main) {
  main(Deno.args.slice());
}
