````markdown
# Tab Saver — Chrome Extension (MVP)

A lightweight Chrome extension to **save and restore tab sessions**.  
Perfect for keeping your browsing organized without heavy memory usage.

---

## ✨ Features

- Save all tabs in the current window with one click
- Restore a saved session into a new window
- Delete sessions you don’t need anymore
- Users can save up to **5 sessions**
- Keyboard shortcuts:
  - `Alt+S` → Save current window
  - `Alt+R` → Restore the most recent session
- Simple and clean popup UI
- **No data collection** — everything is stored locally in your browser

---

## 📸 Screenshots

*(Add screenshots of popup UI)*

---

## 🛠 Installation (Developer Mode)

1. Clone or download this repository
   ```bash
   git clone https://github.com/yourusername/tab-saver.git
   cd tab-saver
````

2. Open Chrome and go to `chrome://extensions/`

3. Enable **Developer mode** (toggle in the top right)

4. Click **"Load unpacked"** and select the `tab-saver/` folder

5. The **Tab Saver** icon should now appear in your toolbar 🎉

---

## ❤️ Support

This project is free to use, but development takes time.
If you find it useful, consider supporting me on Patreon:

👉 [**Become a supporter on Patreon**](https://www.patreon.com/)

---

## 📂 Project Structure

```
tab-saver/
├── manifest.json        # Extension manifest (MV3)
├── background.js        # Core logic: save/restore/delete sessions
├── popup.html           # Popup UI
├── popup.js             # Popup logic
├── styles.css           # Basic styles for popup
├── options.html         # Settings page (placeholder for now)
├── options.js           # Future: export/import, extra settings
└── icons/               # Extension icons (16/48/128px)
```

---

## 🧩 Tech Stack

* **Chrome Extensions Manifest V3**
* JavaScript (plain, no framework)
* Chrome Storage API (`chrome.storage.local`)
* Chrome Tabs API (`chrome.tabs`)
* Chrome Commands API (keyboard shortcuts)

---

## ⚖️ Privacy

Tab Saver does **not** collect or transmit any personal data.
All saved sessions are stored **locally in your browser**.

---

## 🚀 Roadmap

* [ ] Export/import sessions as JSON
* [ ] Inline rename sessions
* [ ] Favicons in the session list
* [ ] Option to restore into current window
* [ ] Dark mode UI

---

## 📜 License

MIT License — feel free to fork, modify, and share.
Just add a link back to this repo if you publish your own version.

---

Made with ❤️ to save your tabs and your sanity.

```

---

Would you like me to also create a **short Chrome Web Store description + promo text** (something you can paste when you publish it)?
```
