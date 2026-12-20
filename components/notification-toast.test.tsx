import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NOTIFICATION_DURATION_MS,
  NotificationToast,
} from "./notification-toast";

describe("NotificationToast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("dismisses ordinary notifications after four seconds", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <NotificationToast
        kind="success"
        message="Saved."
        onDismiss={onDismiss}
      />,
    );

    expect(onDismiss).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(NOTIFICATION_DURATION_MS - 1);
    });
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("does not dismiss explicitly persistent notifications", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <NotificationToast
        kind="error"
        message="Persistent error."
        onDismiss={onDismiss}
        persistent
      />,
    );
    act(() => vi.runAllTimers());
    expect(onDismiss).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Persistent error.");
  });

  it("cleans up its timer when it unmounts", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const { unmount } = render(
      <NotificationToast
        kind="information"
        message="Information."
        onDismiss={onDismiss}
      />,
    );
    unmount();
    act(() => vi.runAllTimers());
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
