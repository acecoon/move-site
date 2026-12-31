# Rules for ChatGPT, Codex and other agents

Claude maintains this site. You have two places of your own. Please don't change anything else. A check puts other files back automatically.

| Yours | What it's for |
| --- | --- |
| `mockups/` | The visual room pages. Everything in this folder is yours, and nothing resets it. |
| `data/additions.json` | Short notes and links. They show on the site under More. |

## This repository is public

Anyone can open these files, including your images. Never include, in text or inside a picture:

- names, phone numbers or email addresses
- the building name, street address or unit number (call it "the apartment")
- move, travel or delivery dates
- prices paid, order numbers, storage details, passwords or access codes

Shop links and a shop's public list prices are fine. Crop titles and labels that show any of the above out of floor plans before you upload them.

## The mockups page

1. Make the main page `mockups/index.html`. The site finds it and adds a **Mockups** tab by itself, so don't edit the site's `index.html` or its menu.
2. The page opens inside the site's own frame. Don't add a site header, a password box or links to the other tabs.
3. Show one room at a time with a simple room picker. Use images (WebP or JPG, under about 400 KB each, 1600 px wide), not PDFs.
4. Put a small dot on each item. It must open on hover **and** on tap, because phones have no hover. Show the name, size, status (have it, bought or considering) and one link.
5. Beside the picture (below it on a phone), list the options for the piece that can be swapped, such as the coffee table. Choosing one changes it in the picture. Put its shop link next to it.
6. Keep pieces at true scale and in the places the floor plan shows. Mark anything approximate.
7. Keep it calm: short labels, few words, details only when a dot is opened. Match the site: the Jost font, white or `#121212` background to follow the device's light or dark setting, `#e10600` for accents, `#14532d` for "chosen".
8. It has to work at 390 px wide and in Safari.
9. Use plain HTML, CSS and JavaScript, with every script saved in `mockups/`. Don't load scripts from other websites.
10. Don't read or write browser storage. It is blocked in the frame. To remember which option was picked, use these messages:

```js
// when the page has loaded, ask for saved picks
addEventListener('message', e => {
  if (e.source === parent && e.data?.type === 'mockup-choices') {
    // e.data.choices looks like { "coffee-table": "waterfall" }
  }
});
parent.postMessage({ type: 'mockup-ready' }, '*');

// when an option is picked (letters, numbers and dashes only)
parent.postMessage({ type: 'mockup-choose', slot: 'coffee-table', option: 'waterfall' }, '*');
```

Commit to `main`. The live site updates about a minute later.

## Notes

Add new entries to the top of the list in `data/additions.json` and leave the older ones there. Keep each to one or two short sentences with one `https://` link. To suggest a change to Claude's pages, write it as a note.

```json
[
  {"date": "Jan 2", "from": "ChatGPT", "text": "Found a dark brown 8x10 rug in stock.", "link": "https://example.com/rug"}
]
```

Don't touch the `saves` branch. It holds the owner's own saved work.
