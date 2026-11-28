import iconSvg from "../../../design/svg/app-icon.svg";
import logoSvg from "../../../design/svg/logo-dark.svg";
import symbolSvg from "../../../design/svg/symbol-small-dark.svg";
import { prepareSvg } from "./svg.js";

// The finished artwork of the brand kit (design/README.md): the horizontal logo, the app icon and the small symbol, on the indigo they were made for.
export const LOGO = prepareSvg({ svg: logoSvg, className: "logo" });
export const ICON = prepareSvg({ svg: iconSvg, className: "icon" });
export const SYMBOL = prepareSvg({ svg: symbolSvg, className: "symbol" });
