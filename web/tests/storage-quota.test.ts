/**
 * psy-9: localStorage quota handling + text-cap-on-write tests.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  usePsycheStore,
  MAX_TEXT_RESPONSE_LENGTH,
  STORE_KEY,
} from "../src/state/store";

// Register the full battery so "open-ended" (text responses) exists.
import "../src/instruments/init";

describe("psy-9: text response cap on write", () => {
  beforeEach(() => {
    localStorage.clear();
    usePsycheStore.setState({
      sessions: {},
      results: {},
      activeInstrumentId: null,
      currentItemIndex: 0,
      storageError: null,
      storageBytes: 0,
    });
  });

  it("truncates over-long text responses when recorded", () => {
    const store = usePsycheStore.getState();
    store.startInstrument("open-ended");
    const huge = "z".repeat(MAX_TEXT_RESPONSE_LENGTH + 5000);
    store.recordResponse({ itemId: "open-1", value: huge, timestamp: Date.now() });

    const session = usePsycheStore.getState().sessions["open-ended"];
    const recorded = session.responses.find((r) => r.itemId === "open-1");
    expect(typeof recorded?.value).toBe("string");
    expect((recorded!.value as string).length).toBe(MAX_TEXT_RESPONSE_LENGTH);
  });

  it("leaves in-bounds text responses unchanged", () => {
    const store = usePsycheStore.getState();
    store.startInstrument("open-ended");
    const text = "A perfectly reasonable answer.";
    store.recordResponse({ itemId: "open-2", value: text, timestamp: Date.now() });

    const session = usePsycheStore.getState().sessions["open-ended"];
    const recorded = session.responses.find((r) => r.itemId === "open-2");
    expect(recorded?.value).toBe(text);
  });
});

describe("bq-7426: failed first read blocks persistence", () => {
  const savedState = {
    sessions: {
      "synthetic-b1": {
        instrumentId: "synthetic-b1",
        startedAt: 1000,
        responses: [{ itemId: "synthetic-b1-1", value: 3, timestamp: 1001 }],
      },
    },
    results: {
      "synthetic-b1": { instrumentId: "synthetic-b1", completedAt: 1002, scores: [] },
    },
    selectedTier: "lite",
    activeInstrumentId: "synthetic-b1",
    currentItemIndex: 1,
  };
  const savedBytes = JSON.stringify({ state: savedState, version: 0 }, null, 2);
  const unavailableMessage =
    "Browser storage is unavailable — progress is temporary. Export your data now to avoid losing it.";

  async function freshStore(
    failure: "getItem" | "accessor" | "none",
    data = new Map<string, string>([[STORE_KEY, savedBytes]]),
  ) {
    vi.resetModules();
    let failFirstRead = failure !== "none";
    const storage = {
      getItem: vi.fn((key: string) => {
        if (failure === "getItem" && key === STORE_KEY && failFirstRead) {
          failFirstRead = false;
          throw new DOMException("synthetic blocked read", "SecurityError");
        }
        return data.get(key) ?? null;
      }),
      setItem: vi.fn((key: string, value: string) => { data.set(key, value); }),
      removeItem: vi.fn((key: string) => { data.delete(key); }),
      clear: vi.fn(() => data.clear()),
      key: vi.fn((index: number) => [...data.keys()][index] ?? null),
      get length() { return data.size; },
    };
    const accessor = vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      if (failure === "accessor" && failFirstRead) {
        failFirstRead = false;
        throw new DOMException("synthetic blocked access", "SecurityError");
      }
      return storage;
    });
    // Zustand 5 acquires an unused default adapter before our adapter's read.
    accessor.mockReturnValueOnce(storage);
    const { usePsycheStore: store } = await import("../src/state/store");
    // Flush the queued health report and the independent availability probe.
    await Promise.resolve();
    await Promise.resolve();
    return { store, storage, data };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it.each([
    ["a", "getItem"],
    ["b", "accessor"],
  ] as const)("(%s) preserves saved bytes after failed first %s and ordinary change", async (_, failure) => {
    const { store, storage, data } = await freshStore(failure);
    expect.soft(data.get(STORE_KEY)).toBe(savedBytes);
    expect.soft(store.getState().storageError).toBe(unavailableMessage);

    store.getState().setTier("heavy");
    await Promise.resolve();

    expect.soft(data.get(STORE_KEY)).toBe(savedBytes);
    expect.soft(storage.setItem.mock.calls.filter(([key]) => key === STORE_KEY)).toHaveLength(0);
    expect.soft(store.getState().storageError).toBe(unavailableMessage);

    const { store: reloaded } = await freshStore("none", data);
    expect.soft(reloaded.getState()).toMatchObject(savedState);
    reloaded.getState().setTier("heavy");
    expect.soft(JSON.parse(data.get(STORE_KEY)!).state).toEqual({ ...savedState, selectedTier: "heavy" });
  });

  it("(c) keeps the banner and saved bytes after dismissal, another change and removal", async () => {
    const { store, storage, data } = await freshStore("getItem");
    // The one-shot failure is over; storage really works before dismissal.
    expect(storage.getItem(STORE_KEY)).toBe(data.get(STORE_KEY));
    store.getState().clearStorageError();
    await Promise.resolve();
    expect.soft(store.getState().storageError).toBe(unavailableMessage);

    store.getState().setTier("heavy");
    expect.soft(data.get(STORE_KEY)).toBe(savedBytes);
    store.persist.clearStorage();
    expect.soft(storage.removeItem.mock.calls.filter(([key]) => key === STORE_KEY)).toHaveLength(0);
    expect.soft(data.get(STORE_KEY)).toBe(savedBytes);
    expect.soft(store.getState().storageError).toBe(unavailableMessage);
  });

  it("(d) persists an ordinary first run when the initial read returns null", async () => {
    const { store, storage, data } = await freshStore("none", new Map());
    expect(data.has(STORE_KEY)).toBe(false);
    store.getState().setTier("heavy");

    expect(storage.setItem.mock.calls.some(([key]) => key === STORE_KEY)).toBe(true);
    expect(JSON.parse(data.get(STORE_KEY)!).state).toEqual({
      sessions: {}, results: {}, selectedTier: "heavy", activeInstrumentId: null, currentItemIndex: 0,
    });
    expect(store.getState().storageError).toBeNull();
  });

  it("(e) hydrates the same saved bytes on fresh module loads and resumes writes", async () => {
    const { data } = await freshStore("none");
    expect(data.get(STORE_KEY)).toBe(savedBytes);
    const { store, storage } = await freshStore("none", data);
    expect(store.getState()).toMatchObject(savedState);

    store.getState().setTier("heavy");

    expect(storage.setItem.mock.calls.some(([key]) => key === STORE_KEY)).toBe(true);
    expect(JSON.parse(data.get(STORE_KEY)!).state).toEqual({ ...savedState, selectedTier: "heavy" });
    expect(store.getState().storageError).toBeNull();
  });
});

describe("psy-9: quota-aware storage adapter", () => {
  beforeEach(() => {
    localStorage.clear();
    usePsycheStore.setState({ storageError: null, storageBytes: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("surfaces QuotaExceededError to state instead of silently failing", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      const err = new DOMException("quota", "QuotaExceededError");
      throw err;
    });

    // Any state change triggers persist → setItem → throws. zustand/persist
    // catches the re-thrown error; our adapter has already set storageError.
    usePsycheStore.getState().setTier("heavy");

    expect(spy).toHaveBeenCalled();
    const err = usePsycheStore.getState().storageError;
    expect(err).toBeTruthy();
    expect(err).toMatch(/storage is full/i);
  });

  it("records approximate byte usage and clears error on a successful write", () => {
    // Seed an error, then a healthy write should clear it and set bytes.
    usePsycheStore.setState({ storageError: "stale error" });
    usePsycheStore.getState().setTier("lite");

    const state = usePsycheStore.getState();
    expect(state.storageError).toBeNull();
    expect(state.storageBytes).toBeGreaterThan(0);
    // The persisted blob actually landed in localStorage under STORE_KEY.
    expect(localStorage.getItem(STORE_KEY)).toBeTruthy();
  });

  it("clearStorageError resets the banner", () => {
    usePsycheStore.setState({ storageError: "Browser storage is full." });
    usePsycheStore.getState().clearStorageError();
    expect(usePsycheStore.getState().storageError).toBeNull();
  });

  it("does not persist transient storage-health fields", () => {
    usePsycheStore.getState().setTier("standard");
    const blob = localStorage.getItem(STORE_KEY);
    expect(blob).toBeTruthy();
    const parsed = JSON.parse(blob!);
    // partialize keeps only durable fields in the persisted state.
    expect(parsed.state).toBeDefined();
    expect(parsed.state.storageError).toBeUndefined();
    expect(parsed.state.storageBytes).toBeUndefined();
    expect(parsed.state.selectedTier).toBe("standard");
  });
});
