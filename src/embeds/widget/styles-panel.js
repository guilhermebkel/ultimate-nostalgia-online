import { PANEL_MS } from "./constants.js";

export const buildPanelCss = (origin) => `
.panel{display:none;position:absolute;flex-direction:column;overflow:hidden;width:min(380px,calc(100vw - 32px));height:min(660px,calc(100dvh - var(--by) - 96px));border-radius:28px;background:var(--paper) url("${origin}/img/grain.png") 0 0/160px 160px;box-shadow:0 18px 38px rgb(20 17 15/.35)}
[data-open=true] .panel,[data-closing=true] .panel{display:flex}
[data-closing=true] .panel{pointer-events:none}
[data-mode=button][data-v=bottom] .panel{bottom:calc(var(--by) + 80px)}
[data-mode=button][data-v=top] .panel{top:calc(var(--by) + 80px)}
[data-mode=button][data-h=right] .panel{right:var(--bx)}
[data-mode=button][data-h=left] .panel{left:var(--bx)}
[data-mode=tab] .panel{top:0;bottom:0;width:min(340px,calc(100vw - 48px));height:auto;border-radius:28px 0 0 28px}
[data-mode=tab][data-side=right] .panel{right:0}
[data-mode=tab][data-side=left] .panel{left:0;border-radius:0 28px 28px 0}
.hd{display:flex;align-items:center;justify-content:space-between;flex:none;height:64px;padding:0 8px 0 18px;background:var(--navy)}
.home{display:flex;align-items:center;height:44px}
.logo{display:block;height:34px;width:auto}
.close{display:flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;background:transparent;color:var(--cream)}
.close svg{width:20px;height:20px}
.body{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding:16px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgb(23 18 58/.35) transparent}
.body::-webkit-scrollbar{width:8px}
.body::-webkit-scrollbar-thumb{background:rgb(23 18 58/.35);border-radius:999px;border:2px solid transparent;background-clip:content-box}
.bubble{align-self:flex-start;max-width:92%;padding:11px 14px;border-radius:18px 18px 18px 6px;background:#fff;box-shadow:0 4px 12px rgb(20 17 15/.08);font-size:15px;font-weight:500}
.links{display:flex;flex-wrap:wrap;gap:0 18px;padding:0 2px}
.fl{padding:12px 4px;font-size:15px;font-weight:600;color:var(--soft);background:linear-gradient(var(--yellow),var(--yellow)) bottom/100% 2px no-repeat;transition:background-size .2s ease-out,color .2s}
.fl:hover{background-size:100% 100%;color:var(--ink)}
.ft{flex:none;padding:14px 18px;border-top:2px solid rgb(20 17 15/.08);font-size:13px;font-weight:600;color:var(--soft)}
@media (prefers-reduced-motion:no-preference){
@keyframes float{from{opacity:0;translate:0 14px;scale:.97}}
@keyframes slide{from{opacity:0;translate:calc(var(--nudge)*40px) 0}}
@keyframes floatOut{to{opacity:0;translate:0 14px;scale:.97}}
@keyframes slideOut{to{opacity:0;translate:calc(var(--nudge)*40px) 0}}
@keyframes fade{from{opacity:0}}
@keyframes fadeOut{to{opacity:0}}
@keyframes rise{from{opacity:0;translate:0 12px}}
[data-open=true] .panel{animation:float ${PANEL_MS}ms var(--ease)}
[data-mode=tab][data-open=true] .panel{animation:slide ${PANEL_MS}ms var(--ease)}
[data-closing=true] .panel{animation:floatOut ${PANEL_MS}ms var(--ease) forwards}
[data-mode=tab][data-closing=true] .panel{animation:slideOut ${PANEL_MS}ms var(--ease) forwards}
[data-open=true] .scrim{animation:fade ${PANEL_MS}ms var(--ease)}
[data-closing=true] .scrim{animation:fadeOut ${PANEL_MS}ms var(--ease) forwards}
.bubble,.links{animation:rise .6s var(--ease) var(--d,0ms) backwards}
}
`;
