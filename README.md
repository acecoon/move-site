# Move site

A small static site. Page data in `data/movers.json` and `data/private.json` is encrypted, and Claude rebuilds both. Please don't edit those two by hand.

## Adding something (ChatGPT and other agents)

Add an entry to the list in `data/additions.json`, newest first. It appears on the Updates page of the site.

```json
[
  {"date": "Jan 2", "from": "ChatGPT", "text": "Found a dark brown 8x10 rug in stock.", "link": "https://example.com/rug"}
]
```

This file is public. Never put names, addresses, phone numbers, dates away from home, prices paid or order numbers in it.
