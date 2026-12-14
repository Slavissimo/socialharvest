# SocialHarvest – implementovaný prototyp

Webová aplikácia na stiahnutie komentárov z príspevku na sociálnej sieti, ich prehľadávanie, filtrovanie a export do CSV, XLSX alebo JSON. Ide o implementovaný prototyp k bakalárskemu projektu, vytvorený v rámci 3. odovzdávky predmetu _Používateľské rozhrania a používateľský zážitok_ (FEI TUKE, 2026/2027).

**Autor:** Slavomír Salončuk

## Inštalácia a spustenie

Potrebné: [Node.js](https://nodejs.org/) 22 alebo novší.

```bash
git clone <odkaz-na-tento-repozitár>
cd socialharvest
corepack enable        # sprístupní pnpm (je súčasťou Node.js)
pnpm install
pnpm dev               # aplikácia beží na http://localhost:5173
```

Ďalšie príkazy:

| Príkaz           | Čo robí                                                                |
| ---------------- | ---------------------------------------------------------------------- |
| `pnpm build`     | kontrola typov (TypeScript) a produkčné zostavenie do priečinka `dist` |
| `pnpm preview`   | spustí zostavenú verziu na `http://localhost:4173`                     |
| `pnpm typecheck` | len kontrola typov                                                     |

Namiesto pnpm funguje aj `npm install` a `npm run dev`.

Aplikácia nemá server. Komentáre sa simulujú lokálne (rovnaký odkaz dá vždy rovnaké komentáre) a stiahnuté príspevky, profil a zvolená téma sa ukladajú v prehliadači (`localStorage`). Na začiatok sa vrátiš vymazaním údajov stránky v prehliadači.

## Ako vyskúšať scenáre

**Hlavný scenár (PP01–PP03):**

1. Na stránke _Nové sťahovanie_ klikni na **Vložiť odkaz** (vloží odkaz zo schránky) alebo odkaz vlož do poľa cez Ctrl+V. Bez vlastného odkazu použi tlačidlo **Použi ukážkový príspevok**.
2. Aplikácia rozpozná sieť a zvýrazní ju v zozname podporovaných sietí. Klikni na **Stiahnuť komentáre**.
3. Po stiahnutí sa zobrazí prehľad 300 komentárov. Vyhľadaj napríklad slovo „cena“ (na diakritike nezáleží), prípadne zúž výber podľa typu alebo obdobia.
4. Klikni na **Exportovať**, zvoľ formát XLSX, zaškrtni **Bez mien autorov** a potvrď. Súbor sa stiahne a stiahnutie nájdeš aj v _Mojich sťahovaniach_.

**Problémové a neštandardné stavy (PP05):**

| Stav                                  | Ako ho vyvolať                                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Súkromný alebo zmazaný príspevok      | odkaz `https://www.instagram.com/p/Dk3Pr1vAt9X/`                                                       |
| Neúplný alebo neplatný odkaz          | napr. `instagram.com/p/C8x`                                                                            |
| Nepodporovaná sieť                    | napr. odkaz na príspevok na LinkedIne                                                                  |
| Prerušené sťahovanie                  | počas sťahovania klikni na **Zrušiť sťahovanie** – stiahnuté komentáre môžeš ponechať alebo pokračovať |
| Príspevok bez komentárov              | _Moje sťahovania_ → Reddit · diskusia v r/Slovakia                                                     |
| Hľadanie bez výsledku                 | v komentároch vyhľadaj neexistujúce slovo                                                              |
| Nedostupná sieť                       | v nástrojoch prehliadača nastav režim offline a spusti sťahovanie                                      |
| Prázdna správa v kontaktnom formulári | _Kontakt_ → **Odoslať správu** bez textu                                                               |

## Dizajnový systém

Aplikácia konzistentne používa **Simple Design System (SDS)**, rovnaký systém ako digitálny prototyp vo Figme.

- **Tokeny:** všetky farby (svetlý aj tmavý režim), rozostupy, zaoblenia, typografia a tiene sú CSS premenné v `src/styles/sds-tokens.css`. Súbor je vygenerovaný skriptom `scripts/generate-sds-tokens.py` z premenných SDS exportovaných z Figma súboru (`design-tokens/sds-figma-variables.json`). V komponentoch nie sú pevné farby ani rozmery.
- **Komponenty:** prvky SDS sú implementované ako React komponenty v `src/components/ui`:

| SDS komponent                             | React komponent                                         |
| ----------------------------------------- | ------------------------------------------------------- |
| Button, Icon Button                       | `Button.tsx`                                            |
| Input Field, Textarea Field, Select Field | `TextField.tsx`, `TextareaField.tsx`, `SelectField.tsx` |
| Card                                      | `Card.tsx`                                              |
| Notification                              | `Notification.tsx`                                      |
| Tag                                       | `Tag.tsx`                                               |
| Dialog                                    | `Dialog.tsx`                                            |
| Avatar                                    | `Avatar.tsx`                                            |
| ikony SDS                                 | `Icon.tsx`                                              |

- **Vlastné komponenty** (v SDS chýbajú) sú zložené len zo SDS tokenov: ukazovateľ priebehu (`ProgressBar.tsx`), zoznam komentárov (`CommentList.tsx`) a prázdny stav (`EmptyState.tsx`).
- **Logá sietí:** SDS neobsahuje logá značiek (chýba napríklad X a Reddit), preto sa pri podporovaných sieťach používajú oficiálne logá z balíka Font Awesome Brands (`react-icons`).

## Responzívnosť a prístupnosť

- Rozloženie funguje od 320 px po veľké monitory. Na úzkej obrazovke sa navigácia skryje do menu, panel nástrojov nad komentármi sa preskladá pod seba a dialóg zaberie šírku obrazovky.
- Celá aplikácia je ovládateľná klávesnicou: odkaz _Preskočiť na obsah_, viditeľný fokus, po zmene stránky sa fokus presunie na jej nadpis, dialóg drží fokus vo vnútri a zatvára sa klávesom Esc.
- Polia majú popisy cez `label`, chybové hlášky sú prepojené cez `aria-describedby` a po neúspešnom odoslaní formulára sa fokus presunie na prvé chybné pole.
- Priebeh sťahovania, výsledky hľadania a oznámenia čítačka obrazovky oznámi (`role="progressbar"`, `aria-live`, `role="status"`).
- Tmavý režim sa riadi nastavením systému a dá sa prepnúť v hlavičke. Pri zapnutom obmedzení pohybu (`prefers-reduced-motion`) sa animácie vypnú.
- Kontrola nástrojom axe-core (pravidlá WCAG 2.2 AA) na všetkých stránkach vo svetlom aj tmavom režime a na mobile: 0 porušení.

## Štruktúra projektu

```
src/
├── App.tsx                 # smerovanie stránok
├── main.tsx
├── index.css               # globálne štýly a rozloženie
├── styles/sds-tokens.css   # tokeny SDS (vygenerované)
├── components/
│   ├── ui/                 # komponenty SDS (Button, TextField, Dialog…)
│   ├── ui.tsx              # spoločný import komponentov SDS
│   ├── AppLayout.tsx       # rozloženie, odkaz na preskočenie, fokus pri zmene stránky
│   ├── Header.tsx          # hlavička, navigácia, prepínač témy
│   ├── NetworkTags.tsx     # podporované siete s logami
│   ├── DownloadProgress.tsx
│   ├── CommentToolbar.tsx  # hľadanie, filtre, export
│   ├── CommentList.tsx
│   └── ExportDialog.tsx
├── pages/                  # stránky aplikácie
├── context/AppContext.tsx  # sťahovania, profil a téma (ukladané v prehliadači)
├── data/                   # simulované dáta
├── hooks/
└── lib/                    # overenie odkazu, export CSV/XLSX/JSON, dátumy, texty
```

## Reflexia

### Najdôležitejšie zmeny oproti digitálnemu prototypu

- **Vkladanie odkazu:** v prototype sa vkladanie len simulovalo klávesovou skratkou. V aplikácii je skutočné pole s overením odkazu. Tlačidlo **Vložiť odkaz** číta schránku (ak to prehliadač nedovolí, povie, ako odkaz vložiť ručne) a po vložení sa ihneď zobrazí, akú sieť aplikácia rozpoznala.
- **Tlačidlo Stiahnuť komentáre už nie je neaktívne.** Po kliknutí bez platného odkazu sa zobrazí hláška, čo chýba. Neaktívne tlačidlo nevysvetľovalo, prečo sa nedá pokračovať.
- **Overenie odkazu** rozozná odkazy bez `https://`, mobilné verzie stránok a skutočné tvary odkazov na príspevky jednotlivých sietí. Pri nepodporovanej sieti hláška uvedie, o ktorú sieť ide.
- **Nové stavy, ktoré prototyp nemal:** prerušené sťahovanie s možnosťou ponechať stiahnuté komentáre, nedostupné pripojenie, stránka neexistuje a prázdne _Moje sťahovania_.
- **Komentáre:** hľadanie bez ohľadu na diakritiku so zvýraznením nájdeného textu, filter obdobia počítaný od dátumu stiahnutia, postupné načítanie po 20 komentároch a informácia, koľko komentárov je zobrazených.
- **Export** vytvára skutočné súbory. CSV používa stredník a kódovanie, ktoré slovenský Excel otvorí so správnou diakritikou. Anonymizácia dáva každému autorovi stále rovnaké označenie, takže odpovede ostanú priraditeľné. Exportuje sa aktuálny výber po hľadaní a filtroch.
- **Moje sťahovania a profil** si pamätajú údaje aj po zatvorení prehliadača. Profil sa dá upraviť.
- **Logá sietí** pri podporovaných sieťach vrátane X (Twitter), podľa pripomienky k 2. odovzdávke.

### Ktoré pôvodné rozhodnutie sa ukázalo ako nesprávne

Predpokladal som, že používateľovi stačí jedno pole na odkaz a že odkaz vloží sám, ako je zvyknutý. Pri testovaní digitálneho prototypu ale všetkých 5 účastníkov pri vkladaní odkazu váhalo: nevedeli, že odkaz už majú v schránke, a neboli si istí, či sa vložil. Jeden účastník v SUS ohodnotil istotu pri používaní 1 z 5. Rovnako nesprávne bolo neaktívne tlačidlo _Stiahnuť komentáre_, ktoré nevysvetľovalo, prečo sa nedá pokračovať. Preto aplikácia ponúka viditeľné tlačidlo _Vložiť odkaz_, okamžite potvrdí rozpoznanú sieť a namiesto neaktívneho tlačidla vypíše, čo chýba.

### Ktorý problém ostal nevyriešený

- **Skutočné sťahovanie komentárov.** Prototyp dáta simuluje. Siete obmedzujú prístup cez API (napríklad Instagram vyžaduje schválenú aplikáciu a firemný účet, API siete X je platené), takže zostáva otvorené, z ktorých príspevkov pôjde komentáre reálne získať a ako rýchlo.
- **Osobné údaje.** Export obsahuje mená autorov komentárov. Aplikácia na to len upozorní a ponúkne anonymizáciu, ale neodpovedá, na aký účel a ako dlho môže používateľ takéto údaje spracúvať.
- **Čítanie schránky** nefunguje vo všetkých prehliadačoch rovnako (napríklad Firefox a Safari zobrazia vlastné potvrdenie alebo čítanie odmietnu), preto tlačidlo _Vložiť odkaz_ nemusí vždy fungovať a používateľ dostane len návod.

### Čo by som testoval alebo zmenil v ďalšej iterácii

- **Druhé testovanie s 5 účastníkmi na implementovanej aplikácii** zamerané na vloženie odkazu: čas do spustenia sťahovania, počet chybných pokusov a SUS tvrdenie 9 (istota pri používaní) v porovnaní s prvým testom.
- **Test na mobile:** aplikácia je responzívna, ale na telefóne ju ešte nikto netestoval. Na mobile sa odkaz kopíruje inak (cez ponuku Zdieľať), preto by som overil celý postup od kopírovania odkazu v aplikácii siete.
- **Predvolená anonymizácia:** overiť, či by používateľom nevyhovovalo, keby boli mená autorov pri exporte predvolene skryté (ochrana súkromia už v návrhu).
- **Otvorenie exportu v Exceli** u účastníkov s rôznym nastavením jazyka a ďalší filter (napr. podľa autora), ak by sa ukázal ako potrebný.

## Deklarácia použitia generatívnej AI

**Použitie AI:** Áno

**Nástroje:**

- **Figma Make** – vygenerovanie prvej verzie React projektu z obrazoviek Prototypu v2 a zadania.
- **Claude (Anthropic)** v aplikácii Claude s prístupom k priečinku projektu.

**Účely:**

- vygenerovanie základnej štruktúry aplikácie, stránok a komponentov (Figma Make),
- prepracovanie vygenerovaného kódu: rozdelenie na komponenty SDS, overenie odkazu, simulácia sťahovania, export, prístupnosť a responzívnosť (Claude),
- vygenerovanie CSS tokenov z premenných SDS vo Figme (Claude cez Figma konektor),
- automatická kontrola prístupnosti (axe-core) a scenárov v prehliadači (Claude),
- štruktulizácia textu tohto README vrátane reflexie (Claude).

**Upravené alebo odmietnuté výstupy AI:**

- Figma Make pri exporte do XLSX ukladala text vo formáte CSV s príponou `.xlsx`, takže Excel súbor neotvoril. Export sa prepísal tak, aby vytváral skutočný súbor XLSX.
- Filter _Posledných 7 dní_ z Figma Make porovnával len číslo dňa v mesiaci, takže výsledky boli nesprávne. Filter sa prepísal na výpočet podľa dátumu stiahnutia.
- Figma Make použila Tailwind CSS, vlastné odtiene farieb a 500 kB fotografiu ako avatar. To sa nahradilo tokenmi a komponentmi SDS (avatar s iniciálami), aby aplikácia zodpovedala zvolenému dizajnovému systému.
- Mnoho návrhov dizajnu pre stránky bolo celkom neintuitívnych, respektíve navádzali používateľa iným smerom ako mali. 

**Overenie:** Výsledky testovania (5 účastníkov, SUS) pochádzajú z mojich testov k 2. odovzdávke a nie sú vymyslené. Kód aplikácie som prešiel, spustil a vyskúšal.

## Nepovinné podklady

- Figma Design (digitálny prototyp v1 a v2): [UX Salončuk Slavomír – Prototyp](https://www.figma.com/design/8ROygSSOk658XPVCLRbSen/UX-Salon%C4%8Duk-Slavom%C3%ADr---Prototyp?node-id=3095-2)
- Snímky obrazovky aplikácie:

| Nové sťahovanie                                                                | Hľadanie v komentároch                                                                               |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| ![Nové sťahovanie s rozpoznaným odkazom](docs/screenshots/nove-stahovanie.png) | ![Výsledky hľadania slova cena](docs/screenshots/komentare-hladanie.png)                             |
| **Export v tmavom režime**                                                     | **Súkromný príspevok na mobile**                                                                     |
| ![Dialóg exportu v tmavom režime](docs/screenshots/export-tmavy-rezim.png)     | ![Chybové hlásenie pri súkromnom príspevku na mobile](docs/screenshots/mobil-sukromny-prispevok.png) |

- Prehľad zmien:

| Problém alebo zistenie                                       | Vykonaná zmena                                                 | Zdroj rozhodnutia                               | Stav overenia                                         |
| ------------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| Účastníci nevedeli, či sa odkaz vložil (5 z 5)               | Tlačidlo _Vložiť odkaz_, okamžité potvrdenie rozpoznanej siete | Testovanie digitálneho prototypu (Z1)           | Neoverené novým testom                                |
| Neaktívne tlačidlo nevysvetľovalo, čo chýba                  | Tlačidlo je stále aktívne, chýbajúci odkaz ohlási hláška       | Testovanie, heuristika „pomôcť rozpoznať chybu“ | Neoverené                                             |
| Príliš biele rozhranie (Z2)                                  | Tmavý režim podľa systému a prepínač v hlavičke                | Testovanie                                      | Zapracované v prototype v2, testom neoverené          |
| Chýba kontakt na správcu (Z3)                                | Stránka _Kontakt_ s overením formulára                         | Testovanie                                      | Zapracované v prototype v2, testom neoverené          |
| Chýba filter podľa dátumu (Z4)                               | Filter obdobia počítaný od dátumu stiahnutia                   | Testovanie                                      | Zapracované v prototype v2, testom neoverené          |
| Chýbajú logá podporovaných sietí                             | Logá Facebooku, Instagramu, X (Twitter) a Redditu              | Pripomienka cvičiaceho k 2. odovzdávke          | Implementované                                        |
| CSV s čiarkou sa v slovenskom Exceli zobrazí v jednom stĺpci | CSV so stredníkom a kódovaním UTF-8 s BOM                      | Kontrola exportu počas implementácie            | Overené v LibreOffice, v slovenskom Exceli zatiaľ nie |
