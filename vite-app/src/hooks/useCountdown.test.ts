import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

const START_TIME = new Date("2026-07-14T02:00:00.000Z");

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.setSystemTime(START_TIME);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts down from an absolute 15-minute deadline", () => {
    const expiresAt = new Date(
      START_TIME.getTime() + 15 * 60 * 1000,
    ).toISOString();
    const { result } = renderHook(() => useCountdown(expiresAt));

    expect(result.current).toEqual({
      minutes: 15,
      seconds: 0,
      totalSeconds: 900,
      isExpired: false,
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current).toMatchObject({
      minutes: 14,
      seconds: 59,
      totalSeconds: 899,
      isExpired: false,
    });
  });

  it("recalculates from the clock after a delayed tick", () => {
    const expiresAt = new Date(
      START_TIME.getTime() + 15 * 60 * 1000,
    ).toISOString();
    const { result } = renderHook(() => useCountdown(expiresAt));

    vi.setSystemTime(new Date(START_TIME.getTime() + 5 * 60 * 1000));
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current).toMatchObject({
      minutes: 9,
      seconds: 59,
      totalSeconds: 599,
    });
  });

  it("clamps at zero and stops its interval", () => {
    const expiresAt = new Date(START_TIME.getTime() + 2000).toISOString();
    const { result } = renderHook(() => useCountdown(expiresAt));

    expect(vi.getTimerCount()).toBe(1);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current).toEqual({
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      isExpired: true,
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("clears the interval when the deadline is removed", () => {
    const expiresAt = new Date(
      START_TIME.getTime() + 15 * 60 * 1000,
    ).toISOString();
    const { rerender } = renderHook(({ deadline }) => useCountdown(deadline), {
      initialProps: { deadline: expiresAt as string | null },
    });

    expect(vi.getTimerCount()).toBe(1);
    rerender({ deadline: null });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("treats malformed and elapsed deadlines as expired", () => {
    const { result, rerender } = renderHook(
      ({ deadline }) => useCountdown(deadline),
      { initialProps: { deadline: "not-a-date" } },
    );

    expect(result.current.isExpired).toBe(true);
    expect(result.current.totalSeconds).toBe(0);
    expect(vi.getTimerCount()).toBe(0);

    rerender({ deadline: "2026-07-14T01:59:00.000Z" });
    expect(result.current.isExpired).toBe(true);
    expect(result.current.totalSeconds).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
