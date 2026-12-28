![Dialektspillet](.github/images/logo.png)

# Dialektspillet

A map game about Danish dialects. You hear a short clip of a person who speaks a dialect, and you put a pin on the map of Denmark where you think the person comes from. The closer you are, the more points you get.

**[Play the game](https://dialektspillet.pages.dev)** (in Danish, for 1 to 20 players)

![The big screen shows the answer and all the pins, and the phone shows the points](.github/images/answer.webp)

One big screen shows the game: a computer, a TV or a projector. Each player uses a phone. You do not install anything.

I made the game for fun. It is free, it has no ads, and I do not earn money from it.

The game has 4 sets with 10 clips each. **Do not open `public/data/phrases.js` if you want to play. It contains the answers.** The picture is from the test game.

## Play

1. Open [the game](https://dialektspillet.pages.dev) on a computer. If you have a TV or a projector, connect it to the computer.
2. Select a set and a level, and click "Videre".
3. Scan the QR code with each phone. You can also go to the address on the screen and write the four letters.
4. Click "Start spillet", and play the clip.
5. Each player taps the map to put a pin, and then taps the tick.

The answer comes when all players are ready, when the time is up, or when you click "Vis stedet".

- **You are new to the game:** click the "i" on the first page. A short video shows how you get points.
- **You want to know more about a clip:** click the "i" next to the answer. It has the translation, the story and the full recording.
- **A player comes late:** click "Flere spillere" to show the QR code again. The game waits until you close it.
- **It is New Year:** open [dialektspillet.pages.dev/nytaar](https://dialektspillet.pages.dev/nytaar). It has its own 20 clips and fireworks, and it does not change a game that you have saved.
- **You do not have phones:** click "Spil uden telefoner", and print the maps. The printed maps must have the same level as the game.
- **You play alone:** use one phone, or remove teams until one is left.
- **A phone loses the connection:** it comes back to the same place without help.

## Points

| Your pin is | Points |
|---|---|
| In the correct area | 3 |
| In a neighbour area | 2 |
| Within the distance of the level | 1 |
| Closest of all, when at least two players have a pin | 1 more |

You select the level on the first page:

| Level | Areas on the map | 1 point within |
|---|---|---|
| Let | 7 regions and Bornholm | 100 km |
| Normal | 50 parts of the country | 75 km |
| Svær | 154 historical herreder | 50 km |

With the answer, a circle on the map shows this distance.

For some recordings, the answer is a larger area. All of that area is then correct, and the distance goes to its nearest border.

Areas with a maximum of 5 km of water between them are also neighbours. Some islands have no neighbours. There, a pin within 25 km gives 2 points.

## Keys

| Key | What it does |
|---|---|
| F | Full screen |
| Right arrow or space bar | The next step |
| 1 to 4 | Select a team, when you play with printed maps |
| Escape | Close a note |

## Privacy

The name of a player is only in the room and on the phone of that player, and the room deletes itself 6 hours after the last new screen. The game has no accounts, no cookies and no tracking.

## Sources and licence

The recordings and their texts come from two archives, and the archives own them:

- [Peter Skautrup Centret, Aarhus University](https://jysk.au.dk/samlinger/baandsamling/dialektproever)
- [dialekt.dk, University of Copenhagen](https://dialekt.ku.dk/dialektkort/)

Map: © EuroGeographics for the administrative boundaries. The areas come from Danish Wikipedia and Wikidata.

The code has the [MIT licence](LICENSE). The licence does not include the recordings, the texts, the map data or the fonts. [CREDITS.md](CREDITS.md) has the owner and the terms of each part.

Do you want to help, or run the game on your own computer? Read [CONTRIBUTING.md](CONTRIBUTING.md).
