/* tslint:disable */
/* eslint-disable */

export class Arena {
    free(): void;
    [Symbol.dispose](): void;
    boss_life(): number;
    count(): number;
    flash(): boolean;
    impacts(): number;
    life(): number;
    constructor(pattern: number, interval: number, warning: number, speed: number, rays: number, seed: number);
    player_x(): number;
    player_y(): number;
    points(): number;
    result(): number;
    shooting(): boolean;
    step(input: number): void;
    telegraph(): boolean;
    ticks(): number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_arena_free: (a: number, b: number) => void;
    readonly arena_boss_life: (a: number) => number;
    readonly arena_count: (a: number) => number;
    readonly arena_flash: (a: number) => number;
    readonly arena_impacts: (a: number) => number;
    readonly arena_life: (a: number) => number;
    readonly arena_new: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly arena_player_x: (a: number) => number;
    readonly arena_player_y: (a: number) => number;
    readonly arena_points: (a: number) => number;
    readonly arena_result: (a: number) => number;
    readonly arena_shooting: (a: number) => number;
    readonly arena_step: (a: number, b: number) => void;
    readonly arena_telegraph: (a: number) => number;
    readonly arena_ticks: (a: number) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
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
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
