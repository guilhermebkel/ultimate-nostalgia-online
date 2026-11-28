// The brand SVGs come from design/svg/ unchanged; this only makes them safe and lets the three tiles hop one by one.
const TITLE = /<title>[^<]*<\/title>/;
const ROLE = / role="img"/;
const TILE = /<rect[^>]*\/><rect[^>]*\/><path[^>]*\/>/g;

export const wrapTiles = (svg) => {
  let index = 0;
  return svg.replace(TILE, (tile) => {
    const wrapped = `<g class="tile" style="--i:${index}">${tile}</g>`;
    index += 1;
    return wrapped;
  });
};

export const prepareSvg = ({ svg, className }) =>
  wrapTiles(svg.replace(TITLE, "").replace(ROLE, "")).replace(
    "<svg ",
    `<svg aria-hidden="true" focusable="false" class="${className}" `,
  );
