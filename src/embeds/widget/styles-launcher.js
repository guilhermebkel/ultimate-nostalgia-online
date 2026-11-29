import { COLORS } from "./constants.js";

// The root, the floating button of the desktop and the tab of the phone. Shapes follow the site: yellow on indigo, the same easing.
export const LAUNCHER_CSS = `
:host{all:initial}
.root{--navy:${COLORS.navy};--yellow:${COLORS.yellow};--cream:${COLORS.cream};--paper:${COLORS.paper};--ink:${COLORS.ink};--soft:${COLORS.inkSoft};--ease:cubic-bezier(.16,1,.3,1);--nudge:1;position:fixed;inset:0;z-index:var(--z);pointer-events:none;font-family:uno-figtree,ui-sans-serif,system-ui,sans-serif;font-size:16px;line-height:1.4;color:var(--ink)}
.root[data-side=left]{--nudge:-1}
.root *{box-sizing:border-box}
.root :where(a){color:inherit;text-decoration:none}
.root button{font:inherit;cursor:pointer}
.fab,.tab,.panel,.scrim{pointer-events:auto}
.root :focus-visible{outline:3px solid var(--ink);outline-offset:3px;border-radius:6px}
.fab:focus-visible,.tab:focus-visible{box-shadow:0 0 0 3px #fff}
.hd :focus-visible{outline-color:var(--yellow)}
.fab{position:absolute;display:block;width:64px;height:64px;padding:0;border:0;border-radius:14px;background:transparent}
.fab-face{display:block;width:64px;height:64px;border-radius:14px;box-shadow:0 0 0 3px var(--yellow),0 10px 22px rgb(20 17 15/.35);transition:transform .15s}
.fab:hover .fab-face{transform:translateY(-2px)}
.icon{display:block;width:64px;height:64px}
[data-v=bottom] .fab{bottom:var(--by)}
[data-v=top] .fab{top:var(--by)}
[data-h=right] .fab{right:var(--bx)}
[data-h=left] .fab{left:var(--bx)}
.tab{position:absolute;top:var(--ty);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;width:44px;height:96px;margin-top:-48px;padding:0;color:var(--yellow);background:var(--navy);border:3px solid var(--yellow);box-shadow:0 6px 16px rgb(20 17 15/.35)}
.chev{width:16px;height:16px}
.symbol{width:30px;height:30px}
[data-side=right] .tab{right:0;border-right:0;border-radius:16px 0 0 16px}
[data-side=left] .tab{left:0;border-left:0;border-radius:0 16px 16px 0}
[data-side=left] .chev{scale:-1 1}
[data-mode=tab] .fab,[data-mode=button] .tab,[data-mode=tab][data-open=true] .tab,[data-mode=tab][data-closing=true] .tab{display:none}
.scrim{display:none;position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:rgb(20 17 15/.55)}
[data-mode=tab][data-open=true] .scrim,[data-mode=tab][data-closing=true] .scrim{display:block}
@media (prefers-reduced-motion:no-preference){
@keyframes bob{50%{translate:0 -8px}}
@keyframes hop{0%,16%,100%{translate:0 0}8%{translate:0 -22px}}
@keyframes hopLogo{40%{translate:0 -30px}}
@keyframes nudge{0%,68%,100%{translate:0 0}78%{translate:calc(var(--nudge)*-9px) 0}88%{translate:0 0}94%{translate:calc(var(--nudge)*-5px) 0}}
[data-open=false] .fab-face{animation:bob 3.6s ease-in-out infinite}
[data-open=false] .tab{animation:nudge 4.8s ease-in-out infinite}
[data-open=false] .tile{animation:hop 4.8s ease-in-out calc(var(--i)*90ms) infinite}
.home:hover .tile{animation:hopLogo 520ms var(--ease) calc(var(--i)*70ms) backwards}
}
`;
