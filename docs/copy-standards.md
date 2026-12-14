# Copy standards

Text the visitor reads lives in `src/locales/<locale>.json`, in English and pt-BR, and is never written in the template. The one exception is the long text of a text page (about, contact, privacy, terms): it lives in `src/content/<locale>/<page id>.json` as typed blocks (ADR 0016), with the same rules of language and voice below, and both languages keep the same blocks.

- Plain, friendly, short. One idea per sentence. No hype words ("amazing", "revolutionary").
- Say what the game is and how to start: "A card game for up to 12 friends. Open a room, send the code and play in the browser."
- Statuses are two words or fewer: "Out now", "Coming soon". A soon game has no button; its status says what is true. Say that the games are free where the page introduces them.
- Numbers are exact and match the game (12 players, 9 minigames, up to 8 players). If a game changes, change the text in the same pull request.
- pt-BR is written, not translated word by word: "Pebolim 3D online", not "Futebol de mesa 3D online". Use "você", the short form of the verb and no regional slang.
- Names are not translated: Zerod, Pebo, Bestiadle, Hero's Play, uno.
- The expansion is "Ultimate Nostalgia Online" in both languages, written as plain text in the footer.
- Alt text: decorative art has an empty `alt`; the share image has its own text in `ogImageAlt`.
