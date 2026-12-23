# Kyu's Murder 🐦‍⬛

Web versions of two small private apps, hosted with GitHub Pages:

- **Period Crow**: period and symptom tracker → https://kyuheri.github.io/Kyu-s-Murder/period/
- **Moody Crow**: DBT emotion and behaviour diary → https://kyuheri.github.io/Kyu-s-Murder/moody/

Start page with both apps: https://kyuheri.github.io/Kyu-s-Murder/

## Install on iPhone

1. Open the link in **Safari**.
2. Tap **Share** (square with arrow), then **Add to Home Screen**.
3. From now on, open the app from the home screen. It also works without internet.

## Where is my data saved?

**Not on GitHub.** GitHub only delivers the app's code to the phone when it's opened.
Everything you enter is saved **on your phone**, in the browser storage of this web address
(called "local storage"). Only that app can read it.

**On an iPhone (added to the home screen):**
- The data sits inside the home-screen app's own storage on that iPhone. It isn't a file you can see in the Files app.
- It's separate from normal Safari. If you open the same link in Safari, the app starts empty, because that's a different storage area.
- It doesn't sync to iCloud or other devices, and it is never sent to anyone, not to GitHub and not to the app's author.
- **Period Crow** keeps everything (periods, symptoms, your own symptoms, settings) in one storage slot.
- **Moody Crow** keeps one slot for all entries (each entry is the same text a .txt file would contain) and one for its settings.

**Real files only appear when you export:**
- **Period Crow:** ⚙ → **Export (.csv)** opens the share sheet. Choose **Save to Files** (iCloud Drive or "On My iPhone") or send it somewhere.
  **Import file** loads such a file back in.
- **Moody Crow:** **Export .txt** on an entry, or **Settings → Export all entries** for one file with everything. Saved the same way.

**When the data is lost:**
- if you delete the app's icon from the home screen
- if you reset the phone, or set up a new one without a backup

So export now and then: that file is your backup.

**On Android in Chrome** it works the same way: the data stays in Chrome's storage for this site.
(The installable Android apps save differently, see their own repositories.)

---

This repository only contains the app code. No personal data is stored here.
