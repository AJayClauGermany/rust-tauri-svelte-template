/* tslint:disable */
/* eslint-disable */
/**
 * A `Result`, looking the same as one from a Tauri command.
 */
export type Outcome<T, E> = { status: "ok"; data: T } | { status: "error"; error: E };

/**
 * A greeting for one person.
 */
export interface Greeting {
    /**
     * Text to show to the user.
     */
    message: string;
}

/**
 * What `greet` returns.
 */
export type GreetOutcome = Outcome<Greeting, GreetError>;

/**
 * What the app says about itself.
 */
export interface About {
    /**
     * The version, such as "0.1.0".
     */
    version: string;
}

/**
 * Why a greeting could not be created.
 *
 * Serialised with a `_tag` field so the frontend can use it as an Effect error unchanged.
 */
export type GreetError = { _tag: "EmptyName" } | { _tag: "NameTooLong"; max: number };


/**
 * See `app_core::about`.
 */
export function about(): About;

/**
 * See `app_core::greet`.
 */
export function greet(name: string): GreetOutcome;

/**
 * Runs once, when the module loads. Panics and logs go to the browser's console.
 */
export function start(): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly about: () => [number, number, number];
    readonly greet: (a: number, b: number) => [number, number, number];
    readonly start: () => void;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
