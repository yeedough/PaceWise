# How Pacewise works

[Back to Pacewise](../README.md) · [Build and test](#build-and-test)

## Design decisions and boundaries

- The coach is a local decision engine. It recognizes a limited set of questions and uses the current checkpoint. It does not converse like a general-purpose AI. There is no uploaded account data, game process access, window capture, input automation or overlay injection.
- The app uses the Global data snapshot dated 14 December 2026. Support and trainee counts reflect the source's Global tags. Future releases, balance changes and missing source details require review. The app does not update itself.
- The editor supports five scenarios. Grandmasters has the most guidance, including an ordered fragment tree, year-end reminders and card effects. Other scenarios primarily use the shared editor. Race objectives are indicative. Follow current in-game objectives, especially for alternate goals, trainee events and scenario overrides.
- Recommended decks use a short list by support type, a bounded search over combinations, and one guest. The separate single-swap comparison evaluates each eligible substitution from the selected pool. Weights reflect the chosen target, growth, blue sparks, available support effects, selected skill, scenario and training coverage. Some conditional effects are unmodeled. Levels between five-level data points are approximated. Auto-build excludes two older multi-character Group cards whose eligibility needs manual verification.
- Skill bundles use a grouped budget search. Related upgrades compete for one place. The objective is a hand-authored utility score. Race attributes eliminate known mismatches. Remaining position, overlap, course timing, conditional effects, evolution requirements and actual activation are not fully modeled. A suggested bundle can wait for a discount. The displayed in-game price including unlearned prerequisite tiers overrides any estimate.
- The pace check is an arithmetic comparison with the selected targets. Training comparisons use the entered stat gains and failure risk. They cannot estimate every scenario reward or later event. No probabilities of winning or achieving a final rating are claimed.
- The scan workflow is assistive. Use the English screen, uncropped labels and an even card grid. Confirm levels, LB diamonds, duplicates, names, positions, stars and prices. Compact view docks a separate topmost window. Use the same control to restore its previous size and pin state.
- [Cygames' terms](https://store.steampowered.com/eula/3224770_eula_0) restrict external tools affecting the service. Independent operation reduces contact with the game. There is no official risk-free assurance.

## Repositories checked

| Source | Decision |
|---|---|
| [UmaTools](https://github.com/daftuyda/UmaTools) | Pinned Global catalog and icons. The original optimizer and server are not required. |
| [Support Card Tracker](https://github.com/mikevskater/uma-musume-card-tracker) | A separate color signature for portrait cards helps when a square thumbnail uses different art. |
| [Pedigree Planner](https://github.com/armorkong/umamusume-factor-planner/blob/main/README_en.md) | Reference for reading and verifying English sparks. This app detects paired color bands and associates stars with individual rows. |
| [Uma Support Tracker](https://github.com/Martin-Milbradt/uma-support-tracker) and [Umalator OCR](https://github.com/LegifyX/umalator-ocr) | Public test examples for recognition and regression checks. |
| [UmatoMusume](https://github.com/akarindt/UmatoMusume) | Windows OCR precedent. Pacewise uses the built-in English reader and manually supplied images. |
| [uma-skill-tools](https://github.com/alpha123/uma-skill-tools) | Research reference for possible future simulation. No race simulator bundled. |

## Build and test

Use x64 Windows with PowerShell 7, .NET Framework 4.8, the installed WebView2 Runtime, Windows English OCR, curl.exe, tar.exe and Node.js 22 or newer. Build scripts invoke the Framework compiler and system WinRT metadata. No npm packages or separate .NET SDK are needed.

From a fresh source copy, run the following in PowerShell. The first step downloads missing pinned dependencies. It validates SHA-256 hashes before unpacking. The smoke test uses its own hidden WebView2 window and profile under build, and never loads the normal app profile.

```powershell
.\prepare.ps1 -Fixtures
.\build.ps1 -Test -Data
node --test tests/engine.test.js tests/pairs.test.js
.\dist\PacewiseTest.exe --smoke
.\dist\PacewiseTest.exe --smoke --probe
.\build.ps1
```

The checked-in color signatures are sufficient for the normal build. To regenerate them, run `.\prepare.ps1 -Portraits` with the optional large reference archive. Review changes to any external data before updating pinned hashes. The release folder explicitly excludes diagnostic screenshots, fixture files, the test profile and the console test executable. The source tree and spare build artifacts are separate from the local release.

## Checks

The unit suite covers levels, conflicts, the single-swap search, reserved SP, group upgrades, race conditions, Ramonu, date logic, aptitude thresholds, checkpoint comparisons and all 6,561 possible complete Wisdom trees. The Windows test exercises rendering, compact mode, profile creation, checkpoint restore, saved legacies, pricing, backup round-trip and scanner review.

The image checks include two public Veteran screens, a career home screen, five rectangular support crops, a row of six catalog icons, an Inspiration example with three Veterans and a shop example with three prices. The sample set is small. These checks cannot establish an accuracy rate for an arbitrary resolution, language or capture. One long inherited skill label was visibly mistranscribed in testing. Verify text before applying. No in-game run was performed.

The additional `--probe` test checks four stacked portrait cards at three crop boundaries. It also resizes the same career, Inspiration and shop examples to 75%, 100% and 150%. It checks all five stats and SP, the three blue and pink pairs and their stars, and the three prices including a discounted offer. It rejects estimated prices in this check. These are regression tests using the same images used to tune the scanner.

When the local `build/fixtures/collection-5x4.png` example is present at test build time, the probe also imports that roster through the review dialog at the same three scales. It checks each of the 20 identities, levels and LB counts, rejects an impossible level for the selected LB and verifies that SR Power Mihono Bourbon saves at level 35 with 2 LB. The private fixture stays outside the portable release. Card review shows a crop of the original level and diamonds. A question mark means unknown. The scanner leaves unread fields for review even if a previous collection entry exists.
