# My Pantry

A small home inventory web app for iPhone: what's at home, what's running low, and what to buy.
Open it in Safari and use **Share > Add to Home Screen**. It works offline and keeps the list on the phone.

## How the code is organised

No framework, no dependencies, no build step. Plain ES modules:

| File | Job |
| --- | --- |
| `index.html` | Page markup and the content security policy |
| `css/app.css` | All styles, light and dark |
| `js/config.js` | Categories, units, levels, storage keys, size limits |
| `js/dates.js` | Expiry date parsing and labels |
| `js/model.js` | What a valid item is: every input is cleaned here |
| `js/store.js` | The item list and saving it on the device |
| `js/backup.js` | Backup codes and setup links (encode, decode, validate) |
| `js/dom.js` | DOM helpers that only ever insert text, never HTML |
| `js/views/list.js` | The At home, Alerts and To buy tabs |
| `js/views/sheets.js` | Level picker, edit form, staples and backup sheets |
| `js/app.js` | Starts the app and connects the pieces |
| `sw.js` | Offline cache |

## Tests

```sh
npm test
```

Runs the model and backup tests with Node's built-in test runner (Node 20 or newer).

See [SECURITY.md](SECURITY.md) for how the app protects your data.
