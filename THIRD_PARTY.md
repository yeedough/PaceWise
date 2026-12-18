# Third-party notices

Pacewise is an unofficial local companion for Umamusume Global. It is unaffiliated with Cygames. Names, character art, illustrations, skill text, logos and other game material remain the property of Cygames and their respective rights holders. The software licenses below do not confer separate rights to game content. This build is for local evaluation. Review rights and current terms before any publication.

## Data included in the local build

- Offline affinity uses shared character groups and points derived from GameTora’s Global [relationship points](https://gametora.com/data/umamusume/en/db-files/succession_relation.f6f31e0b.json) and [group membership](https://gametora.com/data/umamusume/en/db-files/succession_relation_member.92cb83a3.json). Only groups shared by at least two catalog characters were retained. Mechanics checked against the [GameTora calculator](https://gametora.com/umamusume/compatibility) and [uma.guide inheritance guide](https://uma.guide/guides/sparks). Pair ranking weights are Pacewise estimates.

- English support titles in support-titles.json are indexed by card ID from the [GameTora support catalog](https://gametora.com/umamusume/supports), [snapshot 4838f609](https://gametora.com/data/umamusume/support-cards.4838f609.json). Only the English title for each included Global card was retained.

- [UmaTools by daftuyda](https://github.com/daftuyda/UmaTools/tree/6be6272ebcc5c9b6e4901f594f0f531bf173c1a0), project license [GNU GPL v3.0](https://www.gnu.org/licenses/gpl-3.0.html). See GPL-3.0.txt in the packaged licenses folder. The offline catalog is derived from this pinned release's public/assets/master/global.json, support_hints.json, skills_all.json and uma_data.json. The Global skill snapshot reports game version 1.36.0 and 14 December 2026. Support and trainee thumbnails are from its support_thumbs and character_thumbs directories. The catalog transform in catalog.js selects Global rows, shortens fields, links possible hint and event sources, groups effect data, maps support #30137 to its Global name and indexes thumbnails by ID. Changes were made 18 December 2026. The derived dataset is kept with the same GPL notice. The original source snapshot and transformation scripts are retained in the development workspace. No external optimizer code is run.
- [Support Card Tracker by mikevskater](https://github.com/mikevskater/uma-musume-card-tracker/tree/c2153563d9f2ce93d09d5715fb2867492dd2260b) provides the visual reference for the portrait matcher. The local build contains small numeric color signatures derived from the center of the 279 Global cards. The full portrait archive and that project's code are not packaged. No blanket redistribution permission for game artwork was verified.

## Windows components

- [Microsoft.Web.WebView2 1.0.4402.50](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4402.50) supplies Microsoft.Web.WebView2.Core.dll, Microsoft.Web.WebView2.WinForms.dll and the x64 WebView2Loader.dll. Its license text is reproduced in WebView2.txt. The installed WebView2 Runtime is separate.
- Windows.Media.Ocr and .NET Framework are operating system components. No remote OCR, language model or game integration is used.

## Development checks

The development-only fixtures from [LegifyX/umalator-ocr](https://github.com/LegifyX/umalator-ocr), [Martin-Milbradt/uma-support-tracker](https://github.com/Martin-Milbradt/uma-support-tracker), [Uma Reference](https://www.umareference.com/guide/legacies) and [Uma Musume Hub](https://mihonostudios.com/guides/skills) are not included in the portable release. Original links and hashes appear in prepare.ps1.

Review the [English game's Steam terms](https://store.steampowered.com/eula/3224770_eula_0) before use. Pacewise does not claim approval or immunity from enforcement.
