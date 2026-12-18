<div align="center">
  <img src="src/mark.svg" width="64" alt="">
  <h1>Pacewise</h1>
  <p><strong>A Windows companion for Umamusume: Pretty Derby · Global English</strong></p>
  <p>Build a support deck from cards you own, compare legacy pairs, and decide what to train next.</p>
  <p><a href="QUICKSTART.md">Quick start</a> &nbsp;·&nbsp; <a href="#get-started">Build for Windows</a> &nbsp;·&nbsp; <a href="docs/DEVELOPMENT.md">How it works</a></p>
</div>

![The Career desk compares Oguri Cap’s current stats with her targets and recommends Wit training.](docs/images/career.png)

## Plan your run

| When you need to… | Open | What you can do |
| --- | --- | --- |
| Pick six supports | **Support deck** | Lock your favorites, compare swaps, and try a guest card. |
| Choose two parents | **Legacies** | Rank saved families by stat targets, aptitudes, skill hints, and affinity. |
| Decide what to train | **Career desk** | Check which stat is furthest behind and compare training gains and risks. |
| Spend skill points | **Skills** | Compare skill combinations using your race conditions, discounts, and budget. |
| Learn from a past run | **Run history** | Compare checkpoints or reuse an earlier setup. |

<details>
<summary><strong>See how Pacewise compares legacy pairs</strong></summary>

Pick a trainee, distance, and running style. Pacewise compares eligible pairs and shows why the top choice ranks higher. You can accept both parents or change either slot.

![Two selected parents, their known affinity, and the starting stats they contribute.](docs/images/legacies.png)

Choose each parent and grandparent by outfit. Race sparks count as wins. Add other shared G1 wins for a more complete affinity estimate.

</details>

## Get started

This repository contains the Windows x64 source. Build it with **PowerShell 7**, **Node.js 22+**, **.NET Framework 4.8**, and **Edge WebView2 Runtime**. Screenshot recognition uses Windows English OCR.

```powershell
git clone https://github.com/yeedough/PaceWise.git
cd PaceWise
.\prepare.ps1
.\build.ps1 -Data
.\dist\Pacewise.exe
```

Setup downloads and verifies the dependencies. Once built, Pacewise runs offline.

### Try your first checkpoint

1. Explore the sample run, then select **Start my career**. You can start halfway through a career.
2. Capture your stats with <kbd>Win</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>. Switch to Pacewise and press <kbd>Ctrl</kbd> + <kbd>V</kbd>.
3. Select **Read image**, check the values, and apply them. Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to save a checkpoint.

**Your data stays local.** Pacewise reads images you provide and saves your progress in your Windows profile. Use **Settings → Export backup** before moving to another PC.

---

Pacewise is an unofficial fan project. It does not connect to or control the game. Recommendations are estimates, and detailed scenario guidance focuses on Grandmasters.

[Testing and limitations](docs/DEVELOPMENT.md#build-and-test) · [Research](docs/RESEARCH.md) · [Follow-up review](docs/SECOND_REVIEW.md) · [Third-party credits](THIRD_PARTY.md)
