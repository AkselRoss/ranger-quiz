# Rangér Det! – family ranking quiz

A quiz game for 2–8 teams. The TV shows six picture cards (e.g. six stadiums), and each team drags the cards into the right order on a phone, e.g. biggest to smallest. When the quizmaster presses **Vis resultat**, the TV reveals the correct order one card at a time and gives points.

- **Play here:** https://akselross.github.io/ranger-quiz/
- **Language:** Danish
- **Cost:** free. No accounts, no logins, nothing to keep running.

---

## How to play

### 1. Before the guests arrive
1. On the laptop connected to the TV, open **https://akselross.github.io/ranger-quiz/** in Chrome.
2. Click **📺 Start som quizmaster**.
3. In the lobby, pick the **quiz** (Quiz 1, Quiz 2 …), the **number of teams** (2–8) with the − and + buttons, and the **countdown** (*Nedtælling*): Fra (off), 10, 15, 20, 30, 45 or 60 seconds.
4. To start completely over at any time, click the **🏠** button in the top-right corner of the TV and confirm. Everything is reset: quiz choice, teams, team names, points and settings. The game gets new QR codes, and phones from the old game are disconnected and asked to scan a new code.
5. Click the **⛶** button in the top-right corner (or press **F**) to make the quiz full screen. Press **F** or **Esc** to exit.
6. Click **📖 Regler** to show the rules on the TV before you start. Click anywhere to close them. The phones also show a short version of the rules while teams wait.

### 2. Teams join
- The TV shows one QR code per team, each with its own colour and number. Each team scans its own code with a phone camera and opens the link.
- Each team can name itself on its own phone: type the name under **Giv jeres hold et navn** and tap **Gem**. The name shows up on the TV and on every phone straight away. Later in the game, a team can tap its name at the top of the phone (✏️) to change it again.
- The quizmaster can also click a team name on the TV (e.g. "Hold 1") and type a new one.
- When a phone is connected, its card on the TV says **Telefon forbundet**.

### 3. Play a round
1. Click **Start quiz ▶**. The TV shows the question and six coloured picture cards.
2. Each team drags the cards on its phone into order (number 1 at the top) and taps **🔒 Lås vores svar**. A locked answer can't be changed.
3. **The countdown rule** (if switched on in the lobby; default 15 seconds): when the first team locks, a countdown starts on the TV and on the other teams' phones. When it hits 0, every team that hasn't locked gets the order currently on its phone locked automatically. A team whose phone never joined gets no answer that round.
4. The score chips at the top of the TV show **✓ Låst** when a team is done.
5. Click **Vis resultat ✨** (you can do this before the countdown ends). With the countdown off, wait until everyone has locked, or press it whenever you think they've had long enough. The correct order is revealed from #6 up to #1, alongside each team's guess and points. Phones show the team's own result.
6. Click **Næste kategori ▶**. After 10 categories, **Se vinderen 🏆** shows the final standings.

**Tip:** the → arrow key or the space bar does the "next" step, so you can use a presentation clicker.

### Points
| What | Points |
|---|---|
| Card in exactly the right place | 3 |
| Card one place off | 1 |
| Whole ranking perfect | +5 bonus |

A perfect round gives 6 × 3 + 5 = **23 points**.

### If something goes wrong
- **A phone lost connection:** refresh the page on the phone. It rejoins the same team automatically.
- **The TV page was refreshed or closed:** open the same link on the same laptop and click **Start som quizmaster** again. The game continues where it stopped, scores included.
- **Start a new game (e.g. the next quiz):** click **Nyt spil** at the end, then pick another quiz in the lobby. Scores reset, and teams and QR codes stay the same.
- **Changing the number of teams:** do it in the lobby before starting. A phone whose team was removed is asked to pick a team again.
- **A mistake in the last round:** **◀ Tilbage** goes back one step and removes that round's points.
- The TV laptop must stay awake and on the internet. Turn off sleep mode during the quiz.

---

## The quizzes

Each quiz has 10 categories with six picture cards each.

- **Quiz 1** (played December 2026): Geography (country area) · World's tallest buildings · Stadiums · Famous Danes (birth year) · Film (box office) · Music (release year) · Food (calories per 100 g) · Sport (Olympic medals) · Danish companies (revenue) · Danish history (year).
- **Quiz 2:** Mountains (height) · Animals (weight) · Space (diameter) · Danish brands (year founded) · Film (running time) · Eurovision (winning year) · Chili (Scoville strength) · Tennis (Grand Slam titles) · Danish islands (area) · Inventions (year).
- **Quiz 3:** Rivers (length) · Animals (lifespan) · Speed (top speed) · Danish cities (population) · Danish TV series (premiere year) · Bands (year formed) · Food (water content) · Sport (distance) · Buildings (year completed) · The body (organ weight).
- **Quiz 4 (New Year's Eve):** Beer (alcohol %) · Record transfers (fee) · Women on Instagram (followers) · The richest (fortune) · Folketinget (seats in 2022) · The national team (goals) · World leaders (age when taking office) · Sports salaries (earnings) · Champions League (titles) · Happy New Year (who hits midnight first). The follower counts, fortunes and earnings were checked on 28 December 2026 and will drift over time. To swap a picture, save a new one over the matching file in `img/` (e.g. `img/nikita.jpg`) and publish again.

The six items are deliberately picked from different places in each list, not just the top 6, so the order takes real knowledge.

---

## Changing questions or pictures (optional)

All questions live in **`questions.js`**, one block per quiz. To add a new quiz, copy a whole `window.QUIZZES.push({ … });` block, give it a new `id` and `title`, and it shows up in the lobby picker automatically. Each category has six items written in the **correct order** (number 1 first). The game shuffles them by itself. To change something:

1. Open `questions.js` in any text editor and change the names, values or texts.
2. If you add a new item, give it a short unique `id` and a `wiki` value. The `wiki` value is the end of its English Wikipedia address, e.g. `Eiffel_Tower`. If that page's main picture is a logo or map, write `file:` plus the exact Wikimedia Commons file name instead.
3. To fetch a picture for each new item, open Terminal in this folder and run `python3 fetch_images.py`. To use your own picture instead, save it as `img/<id>.jpg`.
4. Ask Claude to publish the change. It pushes the folder to GitHub, and the website updates within a minute.

---

## How it works (for the curious)

- **GitHub Pages** hosts the page for free.
- **PeerJS** connects the phones straight to the TV browser. PeerJS is a widely used free service that introduces devices to each other. After that, the phones and TV talk directly. The TV browser is the "game master": it keeps the scores and saves them on the laptop.
- **SortableJS** handles drag-and-drop on the phones, and **qrcode-generator** draws the QR codes. Both are stored in `vendor/`.
- Pictures come from Wikipedia/Wikimedia Commons and are stored in `img/`. They're for private family use only.
- **Good to know:** the page is publicly reachable for anyone who knows the address, but it isn't listed anywhere and holds no personal data.
