# Contributing

Bugs, ideas and corrections are welcome. [Open an issue](https://github.com/lukasjp11/dialektspillet/issues/new/choose) first if the change is large.

**No spoilers, please.** Do not write the answer of a clip in the title of an issue or a pull request. Many of the people who read them also play the game.

## Run the game

You need Node.js 22 or later, and Chrome for the tests.

```
npm install
npm run dev
npm test
```

There is no build step and no framework. Open `/?test` for a short test game with 3 sentences that are not in the real game. It does not change a game that you have saved. Use it for pictures too.

To play with real phones on your Wi-Fi, run `npm run dev -- --ip 0.0.0.0`. Then open the game with the IP address of the computer, and not with `localhost`.

`public/index.html` also works directly from the folder, but only with printed maps.

## How it works

| Part | Files |
|---|---|
| The big screen | `public/index.html`, `public/js/app.js`, `public/css/style.css` |
| The phone | `public/deltag.html`, `public/js/deltag.js`, `public/css/deltag.css` |
| The printed maps | `public/kort.html`, `public/js/kort.js`, `public/css/kort.css` |
| The rooms | `server/`, `pages/`, `public/js/room.js` |
| New Year, at `/nytaar` | `public/nytaar.html`, `public/data/nytaar.js` (the 20 clips), `public/js/nytaar.js`, `public/css/nytaar.css` |
| The points | `public/js/rules.js` |
| The map and the pins | `public/js/map.js`, `public/js/pins.js` |

The big screen owns the game and counts the points. A room only sends messages between the big screen and the phones, and it deletes itself after 6 hours without a new screen. The phones get the other pins and the answer when the big screen shows them.

The rooms run on Cloudflare Workers. The short address is a Cloudflare Pages site that uses the same rooms.

## Sets, clips and map

- `public/data/phrases.js` has the clips. A clip has a place (`lon`, `lat`) or an area (`omraade`) as its answer.
- `public/data/packs.js` has the sets. A set always has 10 clips. To add a set, add a list of 10 clip ids.
- `tools/make_sounds.py` makes the sound file of each new clip.
- `tools/build_map.py` makes `public/js/map-data.js`. `tools/areas.csv` puts the historical herreder of Svær together to the areas of Normal and Let.
- A clip with `tjek: true` is a clip that nobody has listened to.

## Add a recording

- The recording must come from an archive or a person who lets you use it. Write the source.
- The place must be known. If only the part of the country is known, use an area as the answer.
- The clip must not say the name of the place.

## Before you open a pull request

- Run `npm test`.
- Look at your change on a wide window and on a phone.
- Keep the text in the game in Danish, and keep it short.
- Do not edit `public/js/map-data.js` or `public/js/chalk-letters.js`. The scripts in `tools/` make them.
- If you change a workflow, run `gh actions-lock` to update the lock file.

GitHub publishes the game when a change to it comes to `main`. `npm install` sets a git hook that runs the tests before each push to `main`.

Your code gets the [MIT licence](LICENSE). Recordings keep the terms of their owner. Add them to [CREDITS.md](CREDITS.md).
