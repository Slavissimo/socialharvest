# SocialHarvest – poznámky pre vývoj

Implementovaný prototyp (3. odovzdávka predmetu UX). Základ vygenerovala Figma Make, kód bol potom upravený ručne.

## Technológie

- React 19, React Router 7, TypeScript, Vite 8
- čisté CSS (bez Tailwindu): globálne štýly v `src/index.css`, štýly komponentov v `.css` súboroch vedľa komponentov
- dizajnový systém: Simple Design System (SDS) – tokeny v `src/styles/sds-tokens.css` sú vygenerované z premenných vo Figme (`scripts/generate-sds-tokens.py`)
- simulované dáta bez servera (`src/data/mockData.ts`), stav sa ukladá do `localStorage`

## Pravidlá

- Farby, rozostupy, zaoblenia a písmo len cez premenné `--sds-*`, žiadne pevné hodnoty v komponentoch.
- Nové prvky rozhrania skladať z komponentov v `src/components/ui` (SDS Button, Input Field, Select Field, Card, Notification, Tag, Dialog…).
- Texty v rozhraní sú po slovensky, hlášky hovoria, čo sa stalo a čo urobiť ďalej.
- Prístupnosť: každý prvok ovládateľný klávesnicou, popisy polí cez `label`, chyby cez `aria-describedby`.

## Príkazy

- `pnpm install` – inštalácia závislostí
- `pnpm dev` – vývojový server
- `pnpm build` – kontrola typov a produkčné zostavenie
