# Artwork for Arrrtomata

The maps are drawn by an **art layer** (`../theme.js`). Each visual piece is a named *slot*. Today every slot is drawn in code. These are placeholder graphics.

**The intention is to replace them with illustrations by a human artist.** No game code needs to change for that:

1. Put the artist's file in this folder (SVG preferred; PNG works too, at 2× the box size or more).
2. List it in `ASSETS` at the top of `theme.js`, e.g. `ship: 'assets/ship.svg'`.
3. Reload. The slot now draws the file, scaled to fit its box and centred on the same spot.

| Slot | What it is | Box (map units; maps are 640 × 380) |
|---|---|---|
| `sea` | The background of a chart (old-map parchment) | 640 × 380, the whole chart |
| `island` | An island without treasure | 60 × 60, centred on the island |
| `treasureIsland` | An island with treasure | 60 × 60, centred on the island |
| `ship` | The pirate ship (also each clone) | 34 × 34 |
| `parrot` | The parrot riding on a sailing ship | 18 × 18 |
| `compass` | The compass rose in a corner | 56 × 56 |
| `chest` | A closed treasure chest, on every treasure island | 30 × 26 |
| `chestOpen` | An open chest with gold, where a voyage has just won | 34 × 30 |
| `pirate` | Captain Ada, head and shoulders (next to each level's intro, and at the stern of the deck ship) | 64 × 64 |
| `deckShip` | The ship in the side panel; the parrots of the word are drawn standing on its deck | 340 × 120 |

Some pieces stay drawn in code on top of the artwork, because the game needs them to stay exact and readable:
- route colors, their letters and arrows (color-blind-safe colors plus letters);
- island ids and names;
- the dotted gold ring around treasure islands;
- the yellow glow under islands that have a ship;
- selection rings.

Notes for the artist:
- Islands should read clearly at small sizes and leave the middle calm, since the island's id is printed there.
- The parrot rides on the ship in the color of the parrot that just squawked. A single neutral parrot works; a set of colored ones can be added as extra slots if wanted.
- The chapter map (`home.js`) uses the same sea and compass, and chapter islands drawn by `chapterIsle` in `theme.js`. That slot can get an asset in the same way.
