# Buddy N3 読み物

An offline Japanese N3 graded reader (14 units plus review passages), packaged
as an installable web app (PWA) for GitHub Pages.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The whole app and all study content |
| `manifest.webmanifest` | App name, colours and icons for installing |
| `sw.js` | Service worker: precaches every file so the app works offline |
| `fonts/` | BIZ UDPGothic / BIZ UDPMincho (OFL), subset to the characters the page uses |
| `icons/` | App icons (192, 512, maskable 512, Apple touch icon) |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is |

All paths are relative, so the site works from `https://<username>.github.io/<repo-name>/`.

## 私の単語 (personal word list)

Select a word in a passage (long-press on a phone, drag on a computer) and tap
**＋ 保存** to save it with its reading, meaning, a note and the sentence it
came from. Saved words get a dotted underline in the passages. The toolbar
button **私の単語** opens the list, with filters by unit, 未入力 (meaning
still blank) and learned words, plus JSON export/import and TSV copy.

Everything stays in the browser's `localStorage`, which is per device and
per browser: use **JSONで書き出す** to back up or move the list.

| Key | Contents |
| --- | --- |
| `bnr_read` | Passages marked as read |
| `bnr_prefs` | Furigana and marker settings |
| `bnr_draft_<unit>` | Writing drafts |
| `bnr_words` | 私の単語 entries |
| `bnr_wlprefs` | 私の単語 list filters and sort |

## Updating the content: bump `CACHE_VERSION`

The installed app serves files from its offline cache. **Every time you change
any file** (the text in `index.html`, fonts, icons, manifest), open `sw.js` and
change the line at the top:

```js
const CACHE_VERSION = "v1";   // → "v2", "v3", ...
```

Then commit and push. The next time the app is opened online, the browser
notices that `sw.js` changed, downloads the new files and deletes the old
cache. Close and reopen the app once more to see the new version. If you
forget to bump `CACHE_VERSION`, installed copies keep showing the old content.

If you add a new file the app needs, also add it to `PRECACHE_URLS` in `sw.js`.

### Fonts

The fonts are subset to the characters that appear in `index.html`. If new
content adds kanji that are not in the subset, those characters still show,
but in the phone's fallback font. To rebuild the subsets, download the full
fonts from Google Fonts and run, for each one:

```sh
pyftsubset BIZUDPMincho-Regular.ttf --text-file=chars.txt --flavor=woff2 \
  --layout-features='*' --output-file=fonts/BIZUDPMincho-Regular.woff2
```

where `chars.txt` holds the characters used in `index.html`.

## Publishing

Settings → Pages → Build and deployment → Source: *Deploy from a branch*,
Branch: `main`, folder `/ (root)`.
