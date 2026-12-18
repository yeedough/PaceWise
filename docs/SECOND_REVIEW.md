# A second look at the Global career assistant

**18 December 2026 · Follow-up to the [initial research](RESEARCH.md)**

## Decision

Put **“Help me finish this career”** beside **“Improve my support deck”** on the first screen. A player can start at either point. Carry the same trainee, target, deck and skill plan through both. A player halfway through a career should receive useful guidance without rebuilding the first half of the run.

| Proposed feature | Recommendation | Smallest useful version |
|---|---|---|
| Log progress and ask for help | Core feature | Start on any turn, save a snapshot, ask a question, return later and update only what changed. |
| Situational skill advice | Core feature | Rank actual purchases as buy now, wait or skip for this goal. Explain what could change the answer. |
| Smart support card recognition | Test alongside the first prototype | Read one deck, confirm uncertain details and compare a few owned substitutes. Add bulk collection import after measuring corrections. |
| Smart spark recognition | Include in planning, stage the work | Read blue and pink sparks from selected legacies first. Add green and white sparks with review. During a career, use observed stats and aptitudes directly. |

This is a review of published mechanics, community tests, tool documentation and visible interfaces. I did not test recognition on player screenshots, reproduce community experiments, or measure outcomes in live careers. These sources support feasibility and identify failure modes. They do not establish accuracy, demand or higher win rates.

## What changed after checking the first report

| First conclusion | Second check | Decision |
|---|---|---|
| Grandmasters is a practical first scenario for Global. | [GameTora’s anniversary record](https://gametora.com/umamusume/guides/second-anni-survival-guide) corroborates the simultaneous Global release of the Group card and Ramonu. [Returning players](https://www.reddit.com/r/UmamusumeGame/comments/1y9thum/guides_for_players_returning_for_grandmasters/) and a [separate tips discussion](https://www.reddit.com/r/UmamusumeGame/comments/1ybepbw/tips_compilation_for_grand_masters/) describe the same 2 Speed, 2 Wit, Group and flexible slot starting point. They also describe exceptions. | Keep this as a comparison deck. Its prevalence in discussions does not prove it wins more races. Keep the scenario selectable and the rules dated. |
| Begin with the deck and add a collection over time. | The [Global career screen](https://mihonostudios.com/guides/getting-started) already shows much of the information for a progress check. A fixed deck cannot be rebuilt mid-run. | Also allow a direct start from a current turn. Offer swaps before the run or for the next attempt. During play, focus on achievable actions. |
| Recognition can wait until late in development. | [TeioStep’s change history](https://teiostep.net/changelog) documents roster, deck and veteran import, including errors involving lookalike cards, clipped rows and repeated sparks. The [Global Pedigree Planner manual](https://github.com/armorkong/umamusume-factor-planner/blob/main/README_en.md) documents English spark and star recognition with corrections. | Test recognition early. Keep manual entry available for every field. |
| Connecting the tools is a product opportunity. | [UmaTools](https://daftuyda.moe/optimizer) already exposes career-turn import, screenshot skill input, a budget and race settings. [Uma Stan](https://umastan.com/career-tracker) tracks deck event chains. [NexUma](https://nex-uma.vercel.app/) combines multiple planners. [Scanter’s author](https://note.com/shiny_alpaca1893/n/naa1750da5842?hl=en) describes inventory-based AI advice and limited device testing. | The stronger hypothesis is that a player values a **revised plan after a setback**. Test that against simply opening an existing tool. Global compatibility of Scanter was not established. |
| A well-timed skill purchase can change training. | [Ramonu’s card](https://gametora.com/umamusume/supports/30134-mejiro-ramonu) and [Global player tests](https://www.reddit.com/r/UmaMusume/comments/1yamsku/a_notsoshort_guide_to_ramonu_wits_special_effect/) distinguish qualifying velocity effects from a flat Speed stat increase or pure acceleration. [Hint mechanics](https://www.umareference.com/guide/micro-optimizations) introduce a cost to buying too early. | Count qualifying skills already learned, including eligible uniques. Compare immediate training value with future discounts. Treat edge cases as unverified until checked in Global. |

## A mid-career check-in, worked through

**Illustrative situation.** The player is in Classic Year after the first inspiration. They are building for Mile, using SSR Wit Mejiro Ramonu with her unique effect active. They have 160 skill points, four confirmed qualifying skills including their own unique, and no immediate endurance emergency. Their learned skills offer only two reliable mid-race triggers. They have time left to train with Ramonu. They want to know what to buy.

| Visible choice | Example displayed cost | Advice for this run |
|---|---:|---|
| [Mile Straightaways ○](https://teiostep.net/skills/201032-mile-straightaways) | 60 | **Buy now** if no higher-priority purchase needs the points. It fits the goal and takes Ramonu from 16% to the 20% cap when training with her. |
| [Medium Straightaways ○](https://teiostep.net/skills/201102-medium-straightaways) | 60 | **Skip for Mile.** It could contribute to Ramonu's count, but the Mile option also works in the target race. Reconsider for a difficult mandatory Medium race. |
| [Tail Held High](https://teiostep.net/skills/201611-tail-held-high) | 100 | **Wait** if the current build is unlikely to trigger three other skills mid-race. Check again after later purchases. |

The example assumes a level-five hint on each Straightaways skill and no additional discount. Both have a base cost of 100. The [Global hint table](https://mihonostudios.com/guides/skills) gives a 40% discount at that hint level. Use the actual screen price whenever available. The purchase leaves **100 points**. The player does not need to spend them immediately.

**How the answer changes.** If the next mandatory race looks dangerous and a suitable recovery costs 150 points, buying Mile Straightaways would leave too little. Reserve those points and assess recovery first. If five qualifying skills are already learned, Ramonu adds no reason to buy early. If training is over, her training bonus has no remaining value. If only the target distance changes to Medium, the two Straightaways choices reverse, all else equal.

**What the player should actually read**

> Buy Mile Straightaways ○ for 60. It fits your Mile goal and fills Ramonu’s last bonus slot. Keep the remaining 100 for now. Tail Held High needs three other mid-race activations, and your current build lacks reliable triggers. Recheck after your next skill event.

That last sentence about missing triggers requires a known learned-skill list. If it is incomplete, ask whether three reliable triggers exist or give conditional advice. An incomplete screenshot is never evidence that an unseen skill is absent.

## Recognition that the player can correct

### Support cards

1. Identify the screen type. A selected deck, an owned-card list and a finished Veteran's deck establish different facts. Seeing a card in a past run does not prove ownership.
2. Match the artwork and type against Global releases available on the relevant date. Read visible level and limit-break markers independently. Use a second candidate when two variants look alike. An unlocked cap does not establish current level.
3. Confirm guest status, unclear versions and any level that changes a recommendation. Preserve unknown fields. A wrong guest can make an entire proposed deck impossible.
4. For roster imports, merge overlapping screenshots by card ID, flag conflicting levels, and compare coverage with the visible held count only for an unfiltered list. Never delete saved cards because a screenshot missed a row.

The [TeioStep changelog](https://teiostep.net/changelog) records concrete fixes for color versus grayscale matching, unavailable variants, obscured rows and missing cards. It supports trying image matching alongside text recognition. It does not establish that every level or limit break is readable on every device.

### Sparks and legacies

Keep the two parents and four grandparent positions separate. For each position, record the Veteran, spark type, name and star count, plus whether the player confirmed the entry. Multiple Veterans can share the same character and outfit. Merge duplicate readings of one row while preserving the same spark on different ancestors. A missing green spark can be legitimate, so leave identity open when it cannot be inferred.

[GameTora’s legacy mechanics](https://gametora.com/umamusume/legacies) and [Uma Reference’s worked examples](https://www.umareference.com/guide/legacies) support the following distinctions.

| Spark | What to show before starting | What to do after starting |
|---|---|---|
| Blue | Add each starting stat bonus separately. One, two and three stars give 5, 12 and 21 respectively. | Use current stats. Never add the initial bonus again. |
| Pink | Show the starting aptitude change, capped at A. | Read the actual grade after inspiration. S remains uncertain until observed. |
| Green | Distinguish access to a parent's inherited unique from a grandparent's possible later hint. | Separate an available hint from a purchased skill. |
| White | Show relevant possible skill, race or scenario benefits. | Credit only outcomes that actually occurred. |

**A useful recognition test.** Two 2★ Stamina sparks contribute 24 starting Stamina. A 3★ plus a 1★ contributes 26. Both display four total stars. Aggregating stars before calculating the bonus silently changes advice.

For a player entering at mid-career, offer to skip the entire pedigree. Ask for the current aptitude and available skills instead. In a normal Grandmasters run, the Classic and Senior early-April inspiration events are useful opportunities to refresh the plan. [Individual affinity and pedigree position affect later inheritance](https://www.umareference.com/guide/legacies/chance-of-inheriting-sparks).

## What the coach must remember

| Question | Minimum evidence | Appropriate answer |
|---|---|---|
| “Am I still on track?” | Trainee, scenario, target, date, next requirement, current stats and intended style | Give the biggest risk, next priority and a point to reassess. Avoid an invented success percentage. |
| “Train or rest?” | Current energy and mood, upcoming deadline, offered gains, failure chance and relevant scenario rewards | Compare the options shown. Ask for the other candidate if it could change the answer. |
| “Which Wisdom will I get?” | Ordered fragment sequence, including slots 1 and 5 | Explain eligible colors, counts and ties using the [scenario rule](https://gametora.com/umamusume/grand-masters). A color prediction alone cannot rank training options. |
| “What should I buy?” | Actual budget, learned and available skills, current prices, target race and immediate goal | Return an affordable combination, reserve and next decision. State which parts depend on missing skill rows. |
| “What changed since last time?” | Two dated snapshots and any reported purchases or outcomes | Compare the snapshots, retire obsolete advice and flag gaps. Do not invent skipped turns. |

Save stable inputs once. Refresh volatile inputs such as training options, energy, failure chances and fragments when the turn changes. Buying skills can change the budget without advancing the turn. Allow a correction to replace an observation without erasing prior check-ins. When a player asks a follow-up, show which snapshot the answer uses.

## Skill knowledge required for a trustworthy answer

- **Availability.** Track trainee variant and Potential, skill source, current hint, prerequisite, upgrade, learned state and actual remaining price. A support providing a possible hint does not make the skill purchasable. [Skill upgrades and prerequisites](https://umamusu.wiki/Game%3ASkills) explain why a base skill must be accounted for. Avoid charging a prerequisite twice when the displayed total already includes it.
- **Activation.** Match style, distance, surface, course geometry, phase, positioning and dependencies. [Groundwork](https://teiostep.net/skills/201601-groundwork) checks three early activations while Tail Held High checks mid-race. An affordable acceleration skill can be poorly timed on a particular course, as [Uma Reference explains](https://www.umareference.com/guide/pvp-champions-meeting/how-to-win).
- **Evolution.** Check the trainee’s eligible rare skills and conditions while there is time to meet them. At the end, compare the actual evolved effect against the goal. [Global evolution reference](https://uma.guide/guides/evolved-skills) and [GameTora's overview](https://gametora.com/umamusume/guides/second-anni-survival-guide) describe this distinction. Flag unsupported variants explicitly.
- **Timing and goal.** Evaluate the next mandatory race separately from the intended final race. Protect a near-term survival need, then compare skill bundles for the chosen goal. Team Trials activation scoring and course-specific race performance need different priorities. The [Team Trials scoring breakdown](https://gametora.com/umamusume/team-trials-pvp-scoring) documents why.
- **Explanation.** Use verified rules to decide legality, costs, triggers and hard constraints. Use a conversational layer to explain the decision, ask for one missing detail or revise the plan. A generic chat model should not manufacture card effects or prices.

## What to validate before committing to a full build

1. **Replay several real decisions manually.** Ask players to enter midway through a career. Compare their usual workflow with the checkpoint approach. Measure time to actionable advice, how many fields need correction and whether the player understands what would change the recommendation.
2. **Test screenshot readers separately.** Use consented English screenshots from Steam and mobile, including different scales, compression, cropping, overlapping pages, duplicate characters and low-level cards. Hold out entire devices or players for evaluation. Measure exact deck accuracy, guest errors, per-field accuracy, spark-to-ancestor assignment, missed rows, false confident matches and correction time. Compare with manual entry.
3. **Test advice when one fact changes.** Switch Mile to Medium, introduce a 150-point essential purchase, change Ramonu's count from four to five, drop an unseen skill page, replace a guest with an owned card and change the turn. Verify which answers change and why.
4. **Separate usefulness from win claims.** Compare the same deck with and without coaching over repeated comparable careers. Track target attainment, protected stats, critical skill access and player effort. A single run cannot establish a deck or coach advantage.

Start with local, user-selected screenshots, editable saved data and optional export. Keep the app independent of the game client. [Cygames' Steam terms](https://store.steampowered.com/eula/3224770_eula_0) restrict tools affecting the service. Existing third-party products do not establish permission. Global data sourcing and rights to reference images remain open implementation questions.

**Recommendation for the next design session.** Walk through one real Grandmasters run starting halfway through, ask one training question and one skill question, then change a fact and see if the advice adapts. This tests the distinctive part of the idea before investing in full collection scanning or simulation.
