# Rangér Det! – family ranking quiz

A quiz game for two teams. The TV shows six picture cards (e.g. six stadiums), and each team drags the cards into the right order on a phone, e.g. biggest to smallest. When the quizmaster presses **Vis resultat**, the TV reveals the correct order one card at a time and gives points.

- **Play here:** https://akselross.github.io/ranger-quiz/
- **Language:** Danish
- **Cost:** free. No accounts, no logins, nothing to keep running.

---

## How to play

### 1. Before the guests arrive
1. On the laptop connected to the TV, open **https://akselross.github.io/ranger-quiz/** in Chrome.
2. Click **📺 Start som quizmaster**.
3. Click the **⛶** button in the top-right corner (or press **F**) to make the quiz full screen. Press **F** or **Esc** to exit.
4. Click **📖 Regler** to show the rules on the TV before you start. Click anywhere to close them. The phones also show a short version of the rules while teams wait.

### 2. Teams join
- The TV shows one QR code per team. Each team scans its own code with a phone camera and opens the link.
- You can click a team name on the TV (e.g. "Hold 1") and type a fun name instead.
- When a phone is connected, its card on the TV says **Telefon forbundet**.

### 3. Play a round
1. Click **Start quiz ▶**. The TV shows the question and six coloured picture cards.
2. Each team drags the cards on its phone into order (number 1 at the top) and taps **🔒 Lås vores svar**. A team can still tap **Fortryd** to change its answer until you show the results.
3. The score chips at the top of the TV show **✓ Svar låst** when a team is done.
4. Click **Vis resultat ✨**. The correct order is revealed from #6 up to #1, alongside each team's guess and points. Phones show the team's own result.
5. Click **Næste kategori ▶**. After 10 categories, **Se vinderen 🏆** shows the winner.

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
- **Start a new game:** click **Nyt spil** in the lobby or at the end. Scores reset, and the QR codes stay the same.
- **A mistake in the last round:** **◀ Tilbage** goes back one step and removes that round's points.
- The TV laptop must stay awake and on the internet. Turn off sleep mode during the quiz.

---

## The 10 categories

Geography (country area) · World's tallest buildings · Stadiums · Famous Danes (birth year) · Film (box office) · Music (release year) · Food (calories per 100 g) · Sport (Olympic medals) · Danish companies (revenue) · Danish history (year).

The six items are deliberately picked from different places in each list, not just the top 6, so the order takes real knowledge.

---

## Changing questions or pictures (optional)

All questions live in **`questions.js`**. Each category has six items written in the **correct order** (number 1 first). The game shuffles them by itself. To change something:

1. Open `questions.js` in any text editor and change the names, values or texts.
2. If you add a new item, give it a short unique `id` and a `wiki` value. The `wiki` value is the end of its English Wikipedia address, e.g. `Eiffel_Tower`.
3. To fetch a picture for each new item, open Terminal in this folder and run `python3 fetch_images.py`. To use your own picture instead, save it as `img/<id>.jpg`.
4. Ask Claude to publish the change. It pushes the folder to GitHub, and the website updates within a minute.

---

## How it works (for the curious)

- **GitHub Pages** hosts the page for free.
- **PeerJS** connects the phones straight to the TV browser. PeerJS is a widely used free service that introduces devices to each other. After that, the phones and TV talk directly. The TV browser is the "game master": it keeps the scores and saves them on the laptop.
- **SortableJS** handles drag-and-drop on the phones, and **qrcode-generator** draws the QR codes. Both are stored in `vendor/`.
- Pictures come from Wikipedia/Wikimedia Commons and are stored in `img/`. They're for private family use only.
- **Good to know:** the page is publicly reachable for anyone who knows the address, but it isn't listed anywhere and holds no personal data.
