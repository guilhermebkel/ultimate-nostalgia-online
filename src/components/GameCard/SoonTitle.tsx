import type { SoonCardTheme } from "./GameCardTheme";

export const SoonTitle = ({ theme, id, name }: { theme: SoonCardTheme; id: string; name: string }) => (
  <h2 id={id} className={`font-display leading-[.92] font-bold tracking-[-.03em] ${theme.title.className}`}>
    {name}
  </h2>
);
