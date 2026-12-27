# 0015. Games made by other developers

Status: accepted

## Context

The hub lists games made by uno and games made by other developers that the owner promotes here. The card did not say who made the game, so a visitor could take a game of another developer for a game of uno.

## Decision

Each game of `games.json` has a `maker`: `uno` for the games made by uno (Zerod, Pebo, Tilo, Abstruct) and `other` for the games of other developers (Bestiadle, Hero's Play). The field is required and the tests check it.

The home groups the games of `other` under their own title ("Games by other developers", pt-BR "Jogos de outros desenvolvedores"), and their button says "Play on their site" (pt-BR "Jogar no site deles"). The copy adds no other note. The texts are in the locale files, in both languages.

## Consequences

A new game needs a `maker`, and the tests fail without one. The group and its button are chosen from `maker`; the layout that shows the group is a separate change. The hub does not sell those games, and the copy does not say that it does.

The widget (`widget.js`) lists the live games of uno only. The build keeps the games of other makers out of the bundle, so their names, texts and links are not in it. The public script tag and its `data-*` attributes do not change.
