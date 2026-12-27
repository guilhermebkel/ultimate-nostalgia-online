// @vitest-environment jsdom
import { fireEvent, within } from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildWidget } from "../src/embeds/widget/assemble.js";
import { BREAKPOINT_QUERY, MOTION_QUERY, PANEL_MS } from "../src/embeds/widget/constants.js";
import { DEFAULTS } from "../src/embeds/widget/options.js";

const useMedia = ({ reduceMotion = false, narrow = false } = {}) => {
  // Why: jsdom has no media queries; the fake answers only the two queries the widget asks, as a phone or a desktop with or without motion.
  globalThis.matchMedia = (query) => ({
    matches: query === MOTION_QUERY ? !reduceMotion : query === BREAKPOINT_QUERY && narrow,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
};

const mountWidget = (options = {}) => {
  const { host } = buildWidget({
    options: { ...DEFAULTS, ...options },
    hostname: "example.com",
    documentLang: "en",
    origin: "https://ultimatenostalgiaonline.com",
  });
  document.body.append(host);
  const shadow = host.shadowRoot;
  return {
    host,
    shadow,
    root: shadow.querySelector(".root"),
    fab: shadow.querySelector(".fab"),
    tab: shadow.querySelector(".tab"),
    closeButton: shadow.querySelector(".close"),
    scrim: shadow.querySelector(".scrim"),
  };
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("the panel of the widget", () => {
  it("opens with the live games and closes with its close button", () => {
    useMedia();
    const { root, shadow, fab, closeButton } = mountWidget();
    fireEvent.click(fab);
    expect(root.dataset.open).toBe("true");
    expect(fab.getAttribute("aria-expanded")).toBe("true");
    expect(within(shadow).getByRole("dialog")).toBe(shadow.querySelector(".panel"));
    // Why: the panel lists the live games of uno in games.json (Zerod, Pebo, Tilo and Abstruct); the games of other developers are not in it.
    expect(shadow.querySelectorAll(".card")).toHaveLength(4);
    fireEvent.click(closeButton);
    expect(root.dataset.open).toBe("false");
    expect(fab.getAttribute("aria-expanded")).toBe("false");
  });

  it("gives the focus to the close button when it opens", () => {
    useMedia();
    const { shadow, fab } = mountWidget();
    fireEvent.click(fab);
    expect(shadow.activeElement).toBe(shadow.querySelector(".close"));
  });

  it("closes on Escape and gives the focus back to the button after the panel has left", () => {
    useMedia();
    const { root, shadow, fab } = mountWidget();
    fireEvent.click(fab);
    fireEvent.keyDown(root, { key: "Escape" });
    expect(root.dataset.open).toBe("false");
    vi.advanceTimersByTime(PANEL_MS);
    expect(shadow.activeElement).toBe(fab);
  });

  it("keeps the panel on screen while it leaves, and the focus stays inside until it is gone", () => {
    useMedia();
    const { root, shadow, fab, closeButton } = mountWidget();
    fireEvent.click(fab);
    fireEvent.click(closeButton);
    expect(root.dataset.closing).toBe("true");
    vi.advanceTimersByTime(PANEL_MS - 1);
    expect(root.dataset.closing).toBe("true");
    expect(shadow.activeElement).toBe(closeButton);
    vi.advanceTimersByTime(1);
    expect(root.dataset.closing).toBe("false");
    expect(shadow.activeElement).toBe(fab);
  });

  it("gives the focus to the tab on a phone once the drawer has slid back", () => {
    useMedia({ narrow: true });
    const { root, shadow, tab } = mountWidget({ layout: "auto" });
    expect(root.dataset.mode).toBe("tab");
    fireEvent.click(tab);
    fireEvent.click(shadow.querySelector(".close"));
    vi.advanceTimersByTime(PANEL_MS);
    expect(shadow.activeElement).toBe(tab);
  });

  it("closes at once, with no leave animation, when the visitor asks for less motion", () => {
    useMedia({ reduceMotion: true });
    const { root, shadow, fab, closeButton } = mountWidget();
    fireEvent.click(fab);
    fireEvent.click(closeButton);
    expect(root.dataset.closing).toBe("false");
    expect(shadow.activeElement).toBe(fab);
  });

  it("marks the card of the game the page names with data-game, as the current one", () => {
    useMedia();
    const { shadow, fab } = mountWidget({ game: "zerod" });
    fireEvent.click(fab);
    const chips = [...shadow.querySelectorAll(".chip")].map((chip) => chip.textContent);
    expect(chips).toEqual(["You are here"]);
  });
});
