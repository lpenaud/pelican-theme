import { debounce, DebouncedFunction } from "@std/async/debounce";

type FsWatcherChunkType = [string, Set<Deno.FsEvent["kind"]>][];

interface FsWatcherOptions {
  ms: number;
}

export class FsWatcher extends ReadableStream<FsWatcherChunkType> {
  #watcher: Deno.FsWatcher;

  #debounced: DebouncedFunction<
    [controller: ReadableStreamDefaultController<FsWatcherChunkType>]
  >;

  #abort: AbortController;

  #pendings: Map<string, Set<Deno.FsEvent["kind"]>>;

  constructor(paths: string | string[], options?: Partial<FsWatcherOptions>) {
    const { ms }: FsWatcherOptions = {
      ms: 200,
      ...options,
    };
    // start is called before contructor ending
    super({
      pull: (controller) => this.#watch(controller),
      cancel: (reason) => this.#cancel(reason),
    });
    this.#abort = new AbortController();
    this.#watcher = Deno.watchFs(paths, {
      recursive: true,
    });
    this.#debounced = debounce(this.#pull.bind(this), ms, {
      signal: this.#abort.signal,
    });
    this.#pendings = new Map();
  }

  async #watch(
    controller: ReadableStreamDefaultController<FsWatcherChunkType>,
  ) {
    for await (const entry of this.#watcher) {
      for (const p of entry.paths) {
        this.#pendings.getOrInsertComputed(p, () => new Set())
          .add(entry.kind);
      }
      this.#debounced(controller);
    }
  }

  #pull(controller: ReadableStreamDefaultController<FsWatcherChunkType>) {
    const values = [...this.#pendings];
    this.#pendings = new Map();
    controller.enqueue(values);
  }

  #cancel(reason: unknown) {
    this.#abort.abort(reason);
    this.#watcher.close();
  }
}
