<p align="center"><img src="docs/logo.svg" alt="LoCoMo Games: a grinning couch holding two phones" width="820"></p>

<p align="center"><b>Local. Couch. Mobile.</b><br>Eight brain games for your TV. Your phones are the controllers. Your couch is judging you.</p>

![The games screen on a TV, with emoji flying across it](docs/tv-games.jpg)

## Play in one minute

You need one laptop and some phones on the same Wi-Fi. No app, no account, no internet, nothing to install.

1. Download this repository and unzip it.
2. Start it:
   - **Mac:** double-click `Start party.command`. If the Mac blocks it, open Terminal, type `perl` and a space, drag `server.pl` into the window and press Enter.
   - **Windows:** double-click `start-windows.bat`. If the firewall asks, allow private networks.
3. Put the laptop on the TV. Everyone scans the QR code, picks a silly face and grabs a seat.

## The games

| | Game | The idea | Levels |
| --- | --- | --- | --- |
| 🔢 | **Sudoku race** | Same puzzle for everyone. Fill it first. | Mini, Quick, Easy, Medium, Hard |
| ➗ | **Math race** | 10, 20 or 30 sums, at full speed | Easy, Medium, Hard, Genius |
| 🔤 | **Word scramble** | OWRD. WORD! | Easy, Medium, Hard |
| 🧠 | **Memory tiles** | They light up. They vanish. Tap them back. | Easy, Medium, Hard |
| 🎨 | **Color clash** | It says red, but it is blue. Trust your eyes. | Easy, Medium, Hard |
| 🔍 | **Number hunt** | 1, 2, 3... where is 4? | Easy, Medium, Hard |
| 🙃 | **Odd one out** | One of these is not like the others | Easy, Medium, Hard |
| 📈 | **Next number** | 2, 4, 8, ...? | Easy, Medium, Hard |

Can't decide? Press **🎲 Surprise us**.

## The fun bits

- **Live leaderboard.** Faces race across the TV as people answer.
- **Cheeky commentary.** Take the lead, go on a streak or slip up, and the TV will mention it.
- **Throw things at the TV.** Between races, phones can lob 😂 🔥 👏 🤯 😭 🍅 💩 ❤️ across the big screen.
- **Silly awards.** Photo finish, Hot streak, Squeaky clean, Scenic route and the dreaded Banana peel.

![A race on the TV with the live leaderboard](docs/tv-race.jpg)
![Results with confetti, emoji and awards](docs/tv-results.jpg)

<p align="center"><img src="docs/phone-join.jpg" alt="Joining on a phone" width="250"> <img src="docs/phone-lobby.jpg" alt="Throwing emoji from a phone" width="250"> <img src="docs/phone-memory.jpg" alt="Memory tiles on a phone" width="250"></p>

## House rules

- Each race gives 10, 8, 6, 5, 4, 3 and 2 points, then 1 for everyone else who got something right.
- A Sudoku mistake adds 10 seconds. In the other games a wrong answer locks you out for 2 seconds.
- In Math race, Word scramble and Next number you can skip after 15 seconds, for 30 seconds on your time.

## If a phone cannot join

- Use the same Wi-Fi as the laptop, not the guest network, and turn off any VPN.
- Type the address exactly as the TV shows it, starting with `http://`.
- Keep the laptop awake, and keep only one TV page open.

Play on a Wi-Fi network you trust: anyone on it can join.

## For tinkerers

The TV page makes every decision. A tiny server passes messages between it and the phones.

- `server.pl` (Mac) and `server.ps1` (Windows): the server, using only what the computer already has
- `web/logic.js`: every game's rules, questions and scoring
- `web/index.html`: the TV page. `web/phone.html`: the phone page
- `node --test`: runs the tests. Node.js is needed only for this.

## Credits

Code is under the [MIT license](LICENSE). Fonts are Bowlby One and Outfit, under the SIL Open Font License (see [licenses](licenses)). The QR code generator is by Kazuhiko Arase, MIT license. The trophy appears to come from Microsoft's Fluent Emoji, MIT license.
