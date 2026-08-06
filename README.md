# Saluccino Coffee & Brunch

Static multi-page café website built from the supplied Saluccino photographs and Instagram references.

## Pages

- `index.html`: homepage, quick actions, five-photo preview and location
- `speisekarte.html`: menu page, transcribed from the café's printed cards
- `impressionen.html`: all 17 café photos with keyboard-accessible lightbox
- `impressum.html`: legal notice per § 5 DDG and § 18 Abs. 2 MStV
- `datenschutz.html`: privacy policy per Art. 13 GDPR

## Structure

```text
saluccino-cafe/
├── index.html
├── speisekarte.html
├── impressionen.html
├── impressum.html
├── datenschutz.html
├── assets/
│   ├── css/
│   ├── images/
│   │   ├── brand/
│   │   └── cafe/
│   └── js/
└── design/
    ├── references/
    └── qa/
```

Open this folder directly as a project in PyCharm. For a local preview, use PyCharm's built-in preview or serve the folder with a local static server.

## Publication note

The address and opening hours were cross-checked against the supplied Instagram material and a public opening listing.

Menu items, descriptions and prices are transcribed from photographs of the café's printed "Coffee Time" and "Brunch Menü" cards. The small allergen letters after each dish name are the least legible part of those photos and should be proofread against the printed card before publication.

## Before publishing the legal pages

`impressum.html` and `datenschutz.html` are complete in structure but contain placeholders, rendered as highlighted `.placeholder` spans. Every one of them must be replaced with the real business details, and the yellow-bordered `.legal-todo` notice box at the top of each page must be deleted. Search the two files for `placeholder` and `legal-todo` to find everything that still needs attention. Neither page is legal advice; have the final text reviewed before going live.

The privacy policy documents the Phosphor icon library being loaded from the unpkg and jsDelivr CDNs, which transmits visitor IP addresses to third parties. Self-hosting the icon font under `assets/` removes that transfer and lets the corresponding section be deleted.
