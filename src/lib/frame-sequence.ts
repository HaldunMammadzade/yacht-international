/**
 * Streaming image-sequence store for scroll-scrubbed canvas playback.
 *
 * - A tiny preview set (every Nth frame) is decoded up front, so the whole sequence
 *   can be scrubbed immediately and fast scrolling never shows a stale frame.
 * - Full-resolution frames are fetched as compressed blobs (sparse-first, nearest to
 *   the playhead first) and decoded off the main thread into a sliding window around
 *   the playhead, keeping memory flat regardless of sequence length.
 */

export type Drawable = ImageBitmap | HTMLImageElement;

export interface FramePick {
  a: Drawable;
  b?: Drawable;
  mix: number;
}

export interface FrameSequenceOptions {
  count: number;
  dir: string;
  previewDir: string;
  previewStep: number;
  previewCount: number;
  window: number;
  onProgress?: (ratio: number) => void;
  onReady?: () => void;
}

const MAX_FETCH = 5;
const MAX_PREVIEW_FETCH = 8;
const MAX_DECODE = 4;
const EVICT_MARGIN = 3;

const fileName = (index: number) => `${String(index + 1).padStart(4, "0")}.webp`;

async function decode(blob: Blob): Promise<Drawable> {
  if (typeof createImageBitmap === "function") return createImageBitmap(blob);
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  return img;
}

function release(d: Drawable | undefined) {
  if (d && "close" in d) d.close();
}

function sparseOrder(count: number) {
  const order: number[] = [];
  const seen = new Uint8Array(count);
  for (const step of [32, 16, 8, 4, 2, 1]) {
    for (let i = 0; i < count; i += step) {
      if (!seen[i]) {
        seen[i] = 1;
        order.push(i);
      }
    }
  }
  return order;
}

export class FrameSequence {
  /** Bumped whenever a newly decoded frame could change what should be on screen. */
  version = 0;

  private readonly o: FrameSequenceOptions;
  private readonly previews: (Drawable | undefined)[];
  private readonly blobs: (Blob | undefined)[];
  private readonly fetchState: Uint8Array;
  private readonly full = new Map<number, Drawable>();
  private readonly decoding = new Set<number>();
  private readonly queue: number[];
  private queueCursor = 0;
  private inflight = 0;
  private previewsSettled = 0;
  private center = 0;
  private direction = 1;
  private ready = false;
  private disposed = false;

  constructor(options: FrameSequenceOptions) {
    this.o = options;
    this.previews = new Array(options.previewCount);
    this.blobs = new Array(options.count);
    this.fetchState = new Uint8Array(options.count);
    this.queue = sparseOrder(options.count);
  }

  start(initialCenter = 0) {
    this.center = initialCenter;
    let next = 0;
    const loadPreview = () => {
      if (this.disposed || next >= this.o.previewCount) return;
      const i = next++;
      fetch(`${this.o.previewDir}/${fileName(i)}`)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then(decode)
        .then((bitmap) => {
          if (this.disposed) return release(bitmap);
          this.previews[i] = bitmap;
          this.version++;
        })
        .catch(() => undefined)
        .finally(() => {
          this.previewsSettled++;
          this.report();
          loadPreview();
        });
    };
    for (let k = 0; k < MAX_PREVIEW_FETCH; k++) loadPreview();
    this.pump();
  }

  /** Tell the store where the playhead is so it can fetch and decode around it. */
  prime(center: number, direction: number) {
    const c = Math.min(this.o.count - 1, Math.max(0, center));
    if (direction) this.direction = direction;
    if (c === this.center && this.decoding.size === 0 && this.full.has(c)) return;
    this.center = c;
    this.schedule();
    this.pump();
  }

  pick(frame: number): FramePick | null {
    const last = this.o.count - 1;
    const f = Math.min(last, Math.max(0, frame));
    const i0 = Math.floor(f);
    const i1 = Math.min(last, i0 + 1);
    const mix = f - i0;
    const a = this.full.get(i0);
    const b = this.full.get(i1);
    if (a && b) return { a, b, mix };
    const near = mix < 0.5 ? (a ?? b) : (b ?? a);
    if (near) return { a: near, mix: 0 };
    for (let d = 1; d <= 2; d++) {
      const close = this.full.get(i0 - d) ?? this.full.get(i1 + d);
      if (close) return { a: close, mix: 0 };
    }

    const pLast = this.o.previewCount - 1;
    const pf = Math.min(pLast, f / this.o.previewStep);
    const p0 = Math.floor(pf);
    const p1 = Math.min(pLast, p0 + 1);
    const pa = this.previews[p0];
    const pb = this.previews[p1];
    if (pa && pb) return { a: pa, b: pb, mix: pf - p0 };
    if (pa ?? pb) return { a: (pa ?? pb)!, mix: 0 };

    for (let d = 1; d <= pLast; d++) {
      const hit = this.previews[p0 - d] ?? this.previews[p0 + d];
      if (hit) return { a: hit, mix: 0 };
    }
    return null;
  }

  dispose() {
    this.disposed = true;
    this.full.forEach(release);
    this.full.clear();
    this.previews.forEach(release);
    this.previews.length = 0;
    this.blobs.length = 0;
  }

  private report() {
    if (this.ready || this.disposed) return;
    const previews = this.previewsSettled / this.o.previewCount;
    const sharp = this.full.has(this.center) || this.fetchState[this.center] === 3 ? 1 : 0;
    this.o.onProgress?.(previews * 0.85 + sharp * 0.15);
    if (previews >= 1 && sharp) {
      this.ready = true;
      this.o.onReady?.();
    }
  }

  private nextToFetch() {
    const { count, window } = this.o;
    for (let d = 0; d <= window + 2; d++) {
      const ahead = this.center + d * this.direction;
      const behind = this.center - d * this.direction;
      if (ahead >= 0 && ahead < count && this.fetchState[ahead] === 0) return ahead;
      if (d && behind >= 0 && behind < count && this.fetchState[behind] === 0) return behind;
    }
    while (this.queueCursor < this.queue.length) {
      const i = this.queue[this.queueCursor++];
      if (this.fetchState[i] === 0) return i;
    }
    return -1;
  }

  private pump() {
    while (!this.disposed && this.inflight < MAX_FETCH) {
      const i = this.nextToFetch();
      if (i < 0) return;
      this.fetchState[i] = 1;
      this.inflight++;
      fetch(`${this.o.dir}/${fileName(i)}`)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((blob) => {
          if (this.disposed) return;
          this.blobs[i] = blob;
          this.fetchState[i] = 2;
          if (Math.abs(i - this.center) <= this.o.window) this.schedule();
        })
        .catch(() => {
          this.fetchState[i] = 3;
          this.report();
        })
        .finally(() => {
          this.inflight--;
          this.pump();
        });
    }
  }

  private schedule() {
    if (this.disposed) return;
    const { count, window } = this.o;
    const c = this.center;
    for (let d = 0; d <= window && this.decoding.size < MAX_DECODE; d++) {
      const first = c + d * this.direction;
      const second = c - d * this.direction;
      for (const i of d ? [first, second] : [first]) {
        if (i < 0 || i >= count || this.full.has(i) || this.decoding.has(i)) continue;
        const blob = this.blobs[i];
        if (!blob || this.decoding.size >= MAX_DECODE) continue;
        this.decodeFull(i, blob);
      }
    }
    for (const [i, bitmap] of this.full) {
      if (Math.abs(i - c) > window + EVICT_MARGIN) {
        release(bitmap);
        this.full.delete(i);
      }
    }
  }

  private decodeFull(i: number, blob: Blob) {
    this.decoding.add(i);
    decode(blob)
      .then((bitmap) => {
        if (this.disposed || Math.abs(i - this.center) > this.o.window + EVICT_MARGIN) return release(bitmap);
        this.full.set(i, bitmap);
        this.version++;
        this.report();
      })
      .catch(() => {
        this.fetchState[i] = 3;
        this.report();
      })
      .finally(() => {
        this.decoding.delete(i);
        this.schedule();
      });
  }
}
