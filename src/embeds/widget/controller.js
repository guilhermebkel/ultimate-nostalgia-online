import { BREAKPOINT_QUERY, MOTION_QUERY, PANEL_MS } from "./constants.js";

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

export const createController = ({ host, root, parts }) => {
  const { closeButton, fab, tab, scrim } = parts;
  const isOpen = () => root.dataset.open === "true";
  const getLauncher = () => ({ tab, button: fab })[root.dataset.mode];

  let closeTimer = 0;

  const setOpen = ({ shouldOpen, shouldRestoreFocus }) => {
    clearTimeout(closeTimer);
    root.dataset.open = String(shouldOpen);
    root.dataset.closing = "false";
    fab.setAttribute("aria-expanded", String(shouldOpen));
    tab.setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen) {
      closeButton.focus();
      return;
    }
    const finishClosing = () => {
      root.dataset.closing = "false";
      if (shouldRestoreFocus) {
        getLauncher().focus();
      }
    };
    if (!matchMedia(MOTION_QUERY).matches) {
      finishClosing();
      return;
    }
    // Why: the panel leaves the way it came (the popover shrinks, the drawer slides out) and the tab is back only after it is gone, so the focus goes to the launcher at the end.
    root.dataset.closing = "true";
    closeTimer = setTimeout(finishClosing, PANEL_MS);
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
