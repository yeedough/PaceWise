<div align="center">
  <img src="src/mark.svg" width="52" alt="">
  <h1>Pacewise quick start</h1>
  <p>Plan a run or pick up halfway through a career in Umamusume Global.</p>
  <p><a href="#first-checkpoint">First checkpoint</a> · <a href="#support-deck">Support deck</a> · <a href="#legacy-pairs">Legacy pairs</a> · <a href="#skills">Skills</a> · <a href="#run-history">Run history</a></p>
</div>

**Opening Pacewise for the first time?** If you have the portable ZIP, extract the entire folder and open `Pacewise.exe`. Keep the DLLs, `ui`, and `licenses` beside it. If you downloaded the source, follow the [Windows build instructions](README.md#get-started).

## First checkpoint

1. **Set your goal.** Explore the sample Oguri Cap run, then choose **Start my career** before importing your own cards. Select your trainee, current date, scenario, distance, and running style. Adjust the stat targets for your race.
2. **Bring in your stats.** Press <kbd>Win</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> to capture the game’s stat panel. Switch to Pacewise and press <kbd>Ctrl</kbd> + <kbd>V</kbd>. Choose **Career stats → Read image**. You can also type the values directly on the **Career desk**.
3. **Check the numbers.** A field marked *previous* still holds an older value. Correct any misreads, then choose **Apply reviewed values**.
4. **Save a checkpoint.** Press <kbd>Ctrl</kbd> + <kbd>S</kbd>. Ask the **Career coach** “Am I on track?” or enter two training options to compare them.

![Oguri Cap’s Career desk shows current stats beside targets. The coach recommends Wit because it is furthest behind.](docs/images/career.png)

> [!TIP]
> The arrow beside the date saves your checkpoint and advances half a month. Click the date itself to jump to another turn. Refresh your stats, energy, and skills after advancing.

## Support deck

**Start with your collection.** Open **Support library → Scan cards**. Capture an evenly spaced grid with the levels and diamonds visible. Set the row and column counts, then choose **Read image**.

| What did you capture? | Destination | What happens |
| --- | --- | --- |
| A row or grid of owned cards | **Collection** | Adds or updates the cards you approve. Other cards stay unchanged. |
| A complete six-card lineup | **Deck** | Fills the deck with the sixth card as the guest. |

Review the outfit, level, and limit breaks (LB) before applying. A **?** means the scanner couldn’t read a value. Use **Max unread levels** only for fully leveled cards, since it assumes four limit breaks when the diamonds are unclear.

<details>
<summary><strong>Find or correct a card manually</strong></summary>

- Press <kbd>Ctrl</kbd> + <kbd>F</kbd> in **Support library**. Search by character, card title, skill, or ID. Use **All cards** or **Missing** to find cards you haven’t added.
- Click a diamond to set LB. Type the level and press <kbd>Enter</kbd>, or choose **Max** for the current cap. Lowering LB can lower the level too.
- Edits update matching owned cards in the active deck. Guests and past checkpoints keep their own levels.

</details>

**Compare your options.** In **Support deck**, add at least five eligible supports and a guest. Select **Keep** on any cards you want to retain, then choose **Compare decks** or **Check one swap**. If you explore maxed guests, confirm you can borrow the suggested card in game.

## Legacy pairs

Save two or more families to get a recommendation. Each family contains **one parent and two grandparents**.

1. Open **Legacies → Add parent**. Search by name or outfit and choose the matching portrait. A family label helps distinguish different runs with the same character.
2. Paste the parent’s spark list and choose **Read image**. Keep all three star positions visible. Check each name and star count.
3. For a longer list, scroll in the game and **overlap one complete row**. Paste the next screenshot into the same dialog and read it again. Repeated green and gray sparks on that Veteran keep the first star count.
4. Switch to **Grandparent 1**, then **Grandparent 2**. Repeat the scan for each. Under **G1 wins for affinity**, add any wins missing from the race sparks. Choose **Save family**.
5. Add another family. Select **Use pair** to load the recommendation or **Choose** to change just one slot.

![The selected legacy pair adds Speed and Power. The recommendation explains the advantage over the next pair and shows known affinity.](docs/images/legacies.png)

| To check… | Open |
| --- | --- |
| Starting stat bonuses and aptitude grades | **Starting inheritance** |
| Why a pair ranks higher and which alternatives are available | **Ranking details** |
| Possible skill hints and stat rewards for your race plan | **Gray sparks** |
| Individual star counts across families | **Saved families → Compare individual sparks** |

> [!NOTE]
> Missing names and unrecorded G1 wins can lower the affinity estimate. Gray spark rewards depend on inspiration. If you edit a saved family, load it again to update the active copy.

## Skills

Set your race conditions and the points you want to keep in reserve. Paste the shop screen, select **Skill prices**, and check the discounts, prerequisite costs, and ○ or ◎ versions.

| If you… | Choose |
| --- | --- |
| Bought a skill and still need to deduct its cost in Pacewise | **Mark learned** |
| Already updated your remaining skill points from the game | **Log skill** to avoid deducting the cost twice |

## Run history

Save checkpoints on two different dates to see a progress chart. **Resume** reopens an archived career. **Reuse setup** starts a fresh attempt with the same deck, goals, and legacies.

Pacewise processes screenshots locally. Use **Settings → Export backup** before moving to another PC. Restoring a backup replaces your local data.

---

[Back to Pacewise](README.md) · [How recommendations work](docs/DEVELOPMENT.md) · [Portable text guide](packaging/QUICKSTART.txt)
