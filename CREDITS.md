# Credits

The [MIT licence](LICENSE) is for the code only. The recordings, the texts, the map data, the fonts and the QR code library have other owners and other terms.

| What | Files | Owner | Terms |
|---|---|---|---|
| Recordings | `public/lyd/` | Peter Skautrup Centret and dialekt.dk | Owned by the archives. Not under the MIT licence |
| Sentences and translations | `public/data/phrases.js` | Peter Skautrup Centret and dialekt.dk | Owned by the archives. Not under the MIT licence |
| Coast | `public/js/map-data.js` | EuroGeographics, from Eurostat GISCO | Not for commercial use. The copyright notice is at the bottom right of each map |
| Parishes in each herred | `tools/sogne.csv`, `public/js/map-data.js` | Authors of Danish Wikipedia | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Positions of the parishes | `tools/sogne.csv`, `public/js/map-data.js` | Wikidata | CC0 |
| QR code library | `public/js/vendor/qrcode.js` | Kazuhiko Arase | MIT |
| Andika font | `public/fonts/andika-*` | SIL International | SIL Open Font License |
| Coast in the logo | `public/logo/` | Natural Earth | Public domain |
| Letters in the logo | `public/logo/`, drawn from the Rubik font | The Rubik Project Authors | SIL Open Font License |
| Kalam font | `public/fonts/kalam-*`, `public/js/chalk-letters.js` | Indian Type Foundry | SIL Open Font License |

## The recordings

The recordings and their texts come from two archives:

- [Peter Skautrup Centret, Aarhus University](https://jysk.au.dk/samlinger/baandsamling/dialektproever): transcribed recordings from all of Denmark
- [dialekt.dk, University of Copenhagen](https://dialekt.ku.dk/dialektkort/): the dialect map, with transcribed recordings. One clip comes from [Lyt til dialekter](https://dialekt.ku.dk/lyt/)

One clip comes from [På godt jysk](https://jysk.au.dk/jyske-dialekter/paa-godt-jysk-podcast-og-sprogblog-1-1), the podcast of Peter Skautrup Centret.

The archives own them. They have not approved this game, and they have no part in it. The files in `public/lyd/` are copies with a higher and more equal sound level. The spelling is simplified: signs for length, stød and nasal vowels are removed. `public/data/phrases.js` has the source of each clip.

If you want to use the recordings in your own project, ask the archives.

**Do you own a recording, or do you know a person in one?** If you want me to remove it, [open an issue](https://github.com/lukasjp11/dialektspillet/issues/new/choose) and I will remove it.

## The map

© EuroGeographics for the administrative boundaries

The coast comes from [Eurostat GISCO](https://ec.europa.eu/eurostat/web/gisco/geodata). The areas are calculated from the parishes in [Danish Wikipedia](https://da.wikipedia.org/) and their positions in [Wikidata](https://www.wikidata.org/), so the borders are approximate.

I collected the parishes of each herred from the articles about the herreder in Danish Wikipedia, and I put them together in one list. The list in `tools/sogne.csv` and the areas that I made from it have the same licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## No money

I made this game for fun. It is free, it has no ads, and I do not earn money from it.
