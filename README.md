<p align="center"><img src="docs/logo.svg" alt="LoCoMo Games: a grinning couch holding two phones" width="820"></p>

<p align="center"><b>Local. Couch. Mobile.</b><br>Eight brain games for your TV. Your phones are the controllers. Your couch is judging you.</p>

<p align="center">
<a href="https://github.com/sreeragsreenath/LoCoMo-Games/actions/workflows/ci.yml"><img src="https://github.com/sreeragsreenath/LoCoMo-Games/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
<a href="https://github.com/sreeragsreenath/LoCoMo-Games/releases/latest"><img src="https://img.shields.io/github/v/release/sreeragsreenath/LoCoMo-Games" alt="Latest release"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/sreeragsreenath/LoCoMo-Games" alt="MIT license"></a>
</p>

![The games screen on a TV, with people and bots on the leaderboard](docs/tv-games.jpg)

## Play in one minute

You need one laptop and some phones on the same Wi-Fi. No app, no account, and no internet once it is set up. The laptop needs [Node.js](https://nodejs.org) 22 or later; the phones need nothing.

1. Download `LoCoMo-Games.zip` from the [latest release](https://github.com/sreeragsreenath/LoCoMo-Games/releases/latest) and unzip it.
2. Start it:
   - **Mac:** double-click `Start party.command`. If the Mac blocks it, use the line below.
   - **Windows:** double-click `start-windows.bat`. If the firewall asks, allow private networks.
   - **Any computer:** open a terminal in the folder and run `npm start`.
3. Put the laptop on the TV. Everyone scans the QR code, picks a silly face and grabs a seat.

## The games

|     | Game              | The idea                                      | Levels                          |
| --- | ----------------- | --------------------------------------------- | ------------------------------- |
| 🔢  | **Sudoku race**   | Same puzzle for everyone. Fill it first.      | Mini, Quick, Easy, Medium, Hard |
| ➗  | **Math race**     | 10, 20 or 30 sums, at full speed              | Easy, Medium, Hard, Genius      |
| 🔤  | **Word scramble** | OWRD. WORD!                                   | Easy, Medium, Hard              |
| 🧠  | **Memory tiles**  | They light up. They vanish. Tap them back.    | Easy, Medium, Hard              |
| 🎨  | **Color clash**   | It says red, but it is blue. Trust your eyes. | Easy, Medium, Hard              |
| 🔍  | **Number hunt**   | 1, 2, 3... where is 4?                        | Easy, Medium, Hard              |
| 🙃  | **Odd one out**   | One of these is not like the others           | Easy, Medium, Hard              |
| 📈  | **Next number**   | 2, 4, 8, ...?                                 | Easy, Medium, Hard              |

Can't decide? Press **🎲 Surprise us**.

## The fun bits

- **Live leaderboard.** Faces race across the TV as people answer.
- **Cheeky commentary.** Take the lead, go on a streak or slip up, and the TV will mention it.
- **Bots.** Playing solo, or need to fill the couch? Add up to six from the TV. Pick Sleepy, Clever or Beast, and tap a bot's level to change it.
- **Teams.** Turn them on to shuffle everyone into two sides, or stay free-for-all. Tap a player to switch sides, or a team's name to rename it.
- **Throw things at the TV.** Between races, phones can lob 😂 🔥 👏 🤯 😭 🍅 💩 ❤️ across the big screen.
- **Silly awards.** Photo finish, Hot streak, Squeaky clean, Scenic route and the dreaded Banana peel.

![Two shuffled teams of people and bots](docs/tv-teams.jpg)
![A race on the TV with the live leaderboard](docs/tv-race.jpg)
![Results with confetti, emoji and awards](docs/tv-results.jpg)

<p align="center"><img src="docs/phone-join.jpg" alt="Joining on a phone" width="200"> <img src="docs/phone-lobby.jpg" alt="Throwing emoji from a phone" width="200"> <img src="docs/phone-scramble.jpg" alt="Word scramble on a phone" width="200"> <img src="docs/phone-sudoku.jpg" alt="Sudoku on a phone" width="200"></p>

## House rules

- Each race gives 10, 8, 6, 5, 4, 3 and 2 points, then 1 for everyone else who got something right.
- With teams on, each team also scores ten times its players' average points, so uneven teams are fair.
- A Sudoku mistake adds 10 seconds. In the other games a wrong answer locks you out for 2 seconds.
- In Math race, Word scramble and Next number you can skip after 15 seconds, for 30 seconds on your time.

## If a phone cannot join

- Use the same Wi-Fi as the laptop, not the guest network, and turn off any VPN.
- Type the address exactly as the TV shows it, starting with `http://`.
- Keep the laptop awake, and keep only one TV page open.

Play on a Wi-Fi network you trust: anyone on it can join.

## Join in

Want to add a word, a joke or a whole new game? Yes please. [CONTRIBUTING.md](CONTRIBUTING.md) gets you going in a few minutes, and there is no build step.

Using [Claude Code](https://claude.com/claude-code)? Open this folder and ask it to start the games, or to help you build one. [CLAUDE.md](CLAUDE.md) tells it how.

## Credits

Code is under the [MIT license](LICENSE). Fonts are Bowlby One and Outfit, under the SIL Open Font License (see [licenses](licenses)). The QR code generator is by Kazuhiko Arase, MIT license. The trophy appears to come from Microsoft's Fluent Emoji, MIT license.
