# Fonts

| File | Use | Source and license |
| --- | --- | --- |
| `TwemojiCountryFlags.woff2` | Country flag emoji where the OS has none (Chrome and Edge on Windows show "ID" instead of a flag). Declared in `styles/base.css` with a `unicode-range` that covers only flags, so it downloads only when a flag is shown. Used by the `flag-emoji` class (PhoneInput). | From [country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill) 0.1.10 (code MIT, TalkJS). Flag art from [Twemoji](https://twitter.github.io/twemoji) by Twitter, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); unchanged. |

The two text fonts (Geist Sans, Roboto) are loaded by each app (`design-system/README.md`, section Fonts).
