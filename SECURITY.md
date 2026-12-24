# Security

My Pantry is a static site with no server and no account. These are the protections it has.

**Your list stays on your phone.** Items are kept in the browser's local storage on the device. Nothing is sent anywhere. The site makes no network requests except for its own files.

**Strict content security policy.** Only this site's own scripts, styles, fonts and images can load. Inline scripts and styles, outside servers, plugins, form submissions and `<base>` changes are all blocked.

**No third parties.** Fonts are served from this site instead of Google Fonts, so no one else sees when you open the app. Pages send no referrer.

**Text is never treated as code.** The interface is built with text nodes only (`js/dom.js`); there is no `innerHTML`. An item named `<script>` shows up as those characters.

**Untrusted input is validated.** Setup links and pasted backup codes go through `js/backup.js` and `js/model.js`: size limits, a strict character set, strict UTF-8, known categories and units only, length caps, and removal of control and text-direction characters. A damaged item is skipped instead of breaking the app.

**Setup links.** A setup link carries the starter list after `#`, which browsers never send to the server. Once the app is opened from the Home Screen, the list is removed from the address. Treat a setup link like a private file.

**Framing.** The app refuses to run inside another site's frame.

Limits: anyone who can unlock your phone can open the app, and clearing Safari's website data deletes the list. Keep a backup code.
