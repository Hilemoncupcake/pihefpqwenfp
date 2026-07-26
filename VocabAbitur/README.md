# VocabAbitur

A personal, offline-first vocabulary trainer to build eloquent English for the Bavarian G9 Abitur (2027). 788 hand-curated words across 11 categories — ~75% general eloquence, ~25% Abitur topics (politics, society, global issues, literature). Flashcards + quizzes with SM-2 spaced repetition, streaks, and progress tracking. Everything runs on your phone. No account, no server, no cost.

---

## Part 1 — Put it online for free (GitHub Pages)

You do this once. It gives you a private-ish URL you can open on your iPhone.

1. Create a free account at [github.com](https://github.com) if you don't have one.
2. Create a new repository, e.g. `vocababitur`. Make it **Public** (required for free Pages).
3. Upload **all files in this folder** (drag the whole `VocabAbitur` contents into the GitHub upload page), then commit.
4. In the repo, go to **Settings → Pages**.
5. Under "Build and deployment", set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**. Save.
6. Wait ~1 minute. Your app is now live at:
   `https://<your-username>.github.io/vocababitur/`

That URL is the app. It works offline after the first visit.

> Prefer not to use GitHub? Any static host works (Netlify, Cloudflare Pages, Vercel). The app is just static files.

---

## Part 2 — Install it on your iPhone

1. Open the URL above in **Safari** (must be Safari, not Chrome).
2. Tap the **Share** button (square with an arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**.

You now have a VocabAbitur icon on your home screen. Tapping it opens the app full-screen, just like a native app. Your progress is saved on your phone.

---

## Part 3 — Set up the daily reminder (iOS Shortcuts)

Since this is a web app, reminders use the built-in **Shortcuts** app instead of push notifications. This is a one-time, ~1-minute setup and works reliably.

1. Open the **Shortcuts** app on your iPhone.
2. Tap the **Automation** tab at the bottom.
3. Tap **+** (top right) → **Create Personal Automation**.
4. Choose **Time of Day**.
5. Set your study time (e.g. **19:00 / 7:00 PM**), choose **Daily**, and set **Run Immediately** (so it doesn't ask permission each time).
6. Tap **Next** → **Add Action**.
7. Search for **Open URLs**, add it, and paste your app URL:
   `https://<your-username>.github.io/vocababitur/`
8. Tap **Next** → **Done**.

Every day at your chosen time, your iPhone will open VocabAbitur automatically — a gentle nudge to do your 5–15 minutes. (You'll see a brief banner; tap it to jump straight in.)

You can also change the number of new words per day (5/10/15) any time in the app's **Settings** tab.

---

## How the learning works

- **Today tab** — your daily session: new words as flashcards (tap to flip), then quizzes to lock them in. Words you find hard come back sooner; words you know well come back later (SM-2 spaced repetition).
- **Library tab** — browse or search all 788 words, filter by category, and star favourites.
- **Progress tab** — streak, words learned, accuracy, and per-category completion.
- **Settings tab** — daily word count, German hints toggle, reminder guide, reset.

## Categories

**General eloquence (~75%):** Sophisticated Alternatives · Argumentation & Rhetoric · Academic & Analytical · Descriptive & Expressive · Idiomatic & Figurative · Abstract & Conceptual · Conversational Elevators

**Abitur-specific (~25%):** Politics & Government · Society & Identity · Global Issues · Literature & Culture

## Privacy

All data (your progress, streaks, settings) is stored locally on your device via IndexedDB. Nothing is ever sent anywhere. There is no analytics, no tracking, no account.

## Tech

Vanilla HTML/CSS/JS. No frameworks, no build step, no dependencies. Offline via a service worker. To edit vocabulary, change `js/data/vocabulary.js`.
