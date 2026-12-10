export const CARDS_CSS = `
.card{position:relative;flex:none;display:flex;flex-direction:column;justify-content:space-between;height:168px;padding:16px;border-radius:22px;background:var(--c);color:#fff;box-shadow:0 10px 22px rgb(20 17 15/.16);transition:translate .3s var(--ease),box-shadow .3s}
.banner{position:absolute;inset:0;z-index:9;border-radius:inherit}
.copy{position:relative;z-index:2;max-width:58%}
.name{font-family:uno-fredoka,ui-rounded,sans-serif;font-weight:700;font-size:28px;line-height:.95;letter-spacing:-.03em}
.short{margin:6px 0 0;max-width:26ch;font-size:13.5px;font-weight:500;line-height:1.35}
.action{position:relative;z-index:10;display:flex;pointer-events:none}
.cta{pointer-events:auto;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:14px;background:#fff;color:var(--ink);font-family:uno-fredoka,ui-rounded,sans-serif;font-weight:600;font-size:16px;transition:translate .15s,background-color .15s}
.cta:hover{background:#ffe27a;translate:0 -2px}
.cta svg{width:18px;height:18px;transition:translate .2s var(--ease)}
.cta:hover svg{translate:3px 0}
.chip{display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:999px;background:rgb(20 17 15/.4);font-family:uno-fredoka,ui-rounded,sans-serif;font-weight:600;font-size:13px}
.art{position:absolute;z-index:1;rotate:calc(var(--r,0deg) + var(--tilt,0deg));transition:rotate .45s var(--ease)}
.art-heros{right:5%;top:50%;translate:0 -50%;width:108px;height:auto;--r:-4deg;border-radius:10px;box-shadow:0 14px 26px rgb(0 0 0/.45)}
.art-bestiadle{right:5%;top:50%;translate:0 -50%;width:96px;height:auto;--r:-4deg;border-radius:10px;box-shadow:0 14px 26px rgb(0 0 0/.45)}
.art-pebo{right:7%;top:50%;translate:0 -50%;height:84%;width:auto;--r:4deg;filter:drop-shadow(0 10px 12px rgb(0 0 0/.3))}
.fan{--cw:54px;left:calc(100% - 16px - var(--cw)*1.48);bottom:calc(16px + var(--cw)*.29);width:0;height:calc(var(--cw)*1.5);filter:drop-shadow(0 8px 10px rgb(10 20 60/.35))}
.pc{position:absolute;left:calc(var(--cw)*-.5);bottom:0;z-index:var(--z);display:grid;place-items:center;width:var(--cw);aspect-ratio:2/3;border-radius:calc(var(--cw)*.1);color:#fff;background:var(--c);transform-origin:50% 190%;transform:rotate(calc(var(--k)*11deg));box-shadow:inset 0 0 0 calc(var(--cw)*.03) rgb(255 255 255/.2),inset 0 1px 0 rgb(255 255 255/.35)}
.pc .n{margin-top:-4%;font-family:uno-fredoka,ui-rounded,sans-serif;font-size:calc(var(--cw)*.56);font-weight:700;line-height:1;letter-spacing:-.04em;text-shadow:0 calc(var(--cw)*.012) 0 rgb(0 0 0/.22)}
.pc .co{position:absolute;font-family:uno-fredoka,ui-rounded,sans-serif;font-size:calc(var(--cw)*.14);font-weight:700;line-height:1}
.pc .co.a{top:6%;left:9%}
.pc .co.b{right:9%;bottom:6%;rotate:180deg}
.pc.y{color:var(--ink)}
.pc.y .n{text-shadow:none}
.pc svg{width:62%;height:auto}
@media (hover:hover){
.card:hover{translate:0 -5px;box-shadow:0 18px 32px rgb(20 17 15/.26)}
.card:hover .art{--tilt:7deg}
}
@media (prefers-reduced-motion:no-preference){
@keyframes pop{0%{opacity:0;translate:0 30px;scale:.94}60%{opacity:1;translate:0 -4px;scale:1.01}100%{opacity:1;translate:0 0;scale:1}}
.card{animation:pop .7s var(--ease) var(--d,0ms) backwards}
}
`;
