import { BREAKPOINT_QUERY } from "./constants.js";

// The layout: the floating button on a wide screen, the tab on a phone, unless the page chose one (data-layout).
export const watchLayout = ({ root, layout }) => {
  if (layout !== "auto") {
    root.dataset.mode = layout;
    return;
  }
  const query = matchMedia(BREAKPOINT_QUERY);
  const apply = () => {
    root.dataset.mode = query.matches ? "tab" : "button";
  };
  apply();
  query.addEventListener("change", apply);
};

// Open and close: the buttons, the dark area behind the drawer, Escape, and a press outside the panel.
export const createController = ({ host, root, parts }) => {
  const { closeButton, fab, tab, scrim } = parts;
  const isOpen = () => root.dataset.open === "true";
  const launcher = () => ({ tab, button: fab })[root.dataset.mode];

  const setOpen = ({ shouldOpen, shouldRestoreFocus }) => {
    root.dataset.open = String(shouldOpen);
    fab.setAttribute("aria-expanded", String(shouldOpen));
    tab.setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen) {
      closeButton.focus();
    } else if (shouldRestoreFocus) {
      launcher().focus();
    }
  };
  const toggle = () => setOpen({ shouldOpen: !isOpen(), shouldRestoreFocus: true });
  const close = () => setOpen({ shouldOpen: false, shouldRestoreFocus: true });

  fab.addEventListener("click", toggle);
  tab.addEventListener("click", toggle);
  closeButton.addEventListener("click", close);
  scrim.addEventListener("click", close);
  root.addEventListener("keydown", (event) => event.key === "Escape" && isOpen() && close());
  // Why: a press on the game behind closes the panel without taking the focus away from the game.
  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !event.composedPath().includes(host)) {
      setOpen({ shouldOpen: false, shouldRestoreFocus: false });
    }
  });
};
