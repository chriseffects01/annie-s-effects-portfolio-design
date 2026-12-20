import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useUploadPageWarning } from "./use-upload-page-warning";

describe("useUploadPageWarning", () => {
  it("registers only while active and removes its listener on completion or unmount", () => {
    const { rerender, unmount } = renderHook(
      ({ active }) => useUploadPageWarning(active),
      { initialProps: { active: false } },
    );

    expect(dispatchBeforeUnload()).toBe(false);
    rerender({ active: true });
    expect(dispatchBeforeUnload()).toBe(true);

    rerender({ active: false });
    expect(dispatchBeforeUnload()).toBe(false);
    rerender({ active: true });
    expect(dispatchBeforeUnload()).toBe(true);

    act(() => unmount());
    expect(dispatchBeforeUnload()).toBe(false);
  });
});

function dispatchBeforeUnload() {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}
