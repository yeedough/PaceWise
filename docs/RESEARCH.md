# Choosing support cards and guiding a career in Umamusume

**Global / English · Research snapshot · 18 December 2026**

**Follow-up review.** The [second research pass](SECOND_REVIEW.md) revises the prototype order. Let players start mid-career, bring situational skill advice forward, and test support and spark recognition early. The original findings below give the deck-building background.

## The product decision

Build around one question. **Given the cards I have and what went wrong last time, what should I change for this career, and how should I play the new deck?**

The useful unit of advice is a *change to a complete deck*. A player who consistently caps Speed but falls short on Wit needs to know which Speed slot they can afford to give up, which Wit card to use, whether that changes the borrow, and what they should do differently in the first year. A list of strong Wit cards leaves most of that work to the player.

I recommend starting with Grandmasters, one saved Global collection and two entry points, “Improve my deck” and “Build from scratch.” Give the former priority. It produces a useful answer before the player has catalogued every card. The first release should advise the player before and during a career. Choosing a lineup of finished Veterans is outside this scope.

This is desk research, not a tested optimizer. I reviewed Global mechanics guides, individual card records, public tool interfaces and descriptions, player discussions and Cygames' Steam terms. Published mechanics, community strategy and proposed product behavior are identified separately below. I did not benchmark tool accuracy, access an account, run game simulations or survey a representative sample of players.

## 1. What players are struggling with

Three player reports illustrate different failure modes. They support design hypotheses, not estimates of how common the problems are.

| Evidence | Implication to test |
|---|---|
| A [new player overwhelmed by conflicting advice](https://www.reddit.com/r/UmaMusume/comments/1wl9o6q/as_a_new_player_im_beyond_overwhelmed/) described guides assuming resources they lacked. | Show the achievable deck first. Make expensive alternatives optional. |
| A [player asking which supports to pick](https://www.reddit.com/r/UmaMusume/comments/1puxf9e/what_sc_do_i_pick_for_each_position_in_my_team/) framed their problem in terms of race categories. | Let players choose a goal in ordinary language. Derive the relevant card effects and skills for them. |
| A [Grandmasters player reporting a regression](https://www.reddit.com/r/UmamusumeGame/comments/1yiif2s/grandmasters_help/) listed a plausible deck and several strategies they had tried, yet struggled to reproduce earlier results. | Separate deck limitations from how the deck is played. Sometimes the best next experiment is to keep all six cards. |

A single unsuccessful career cannot tell us which cause dominates. Have the player optionally save the final stats, important missing skills and one thing that went wrong. Repeated misses under comparable conditions are stronger evidence than one unlucky run.

## 2. What “best” should mean

The standard deck uses **five owned supports and one guest**. Ordinary character cards conflict with the trainee and with other versions of the same support character. Validate by character identity, then handle Group and Pal restrictions separately using verified card rules. Track current level and limit breaks independently. A raised level cap alone does not mean the player has levelled the card. See [career setup](https://uma.guide/guides/beginners-ura), [character restrictions](https://uma.guide/guides/beginners-tutorial) and [support effects](https://uma.guide/guides/support-cards).

Start with a specific trainee variant, scenario, distance, running style and goal. The trainee's growth rates and legacy sparks can reduce pressure on a particular stat. A course and recovery plan help determine endurance needs. If those inputs are missing, offer a provisional recommendation and state what could reverse it. See [deckbuilding fundamentals](https://uma.guide/guides/deckbuilding).

| Player goal | What the app should protect | What can change |
|---|---|---|
| Finish more careers | Mandatory objectives and enough endurance for difficult races | Favor dependable training, energy management and accessible recovery |
| Fix a recurring stat shortfall | Other stats the player already reaches only narrowly | Test a single swap first, account for secondary gains and inheritance |
| Improve Team Trials scoring | Competitive finishes and skills likely to activate | Favor useful, affordable activations and skill points. [Scoring includes more than finishing position](https://gametora.com/umamusume/team-trials-pvp-scoring). |
| Prepare for a Champions Meeting | Course, style, stamina and access to critical skills | A card that supplies well-timed acceleration can justify weaker raw output. [Course analysis](https://uma.guide/guides/racecourse-analysis) and [acceleration timing](https://uma.guide/guides/skills-acceleration) explain why. |
| Raise evaluation rank | The player's stated rank goal | Keep this separate from predictions of race performance. [UmaTools](https://github.com/daftuyda/UmaTools/blob/main/README.md) also distinguishes rating and Team Trials objectives. |

For the first prototype, support “fix a stat” and “finish reliably” with an optional must-have skill. Course-specific optimization needs verified course and skill conditions before it is credible.

## 3. Why Global needs its own meta

**Observed release difference.** An [older banner forecast](https://uma.guide/guides/banners) anticipated a delayed scenario support. The [December Global schedule](https://uma.guide/guides/release-schedule-december26) and [GameTora's scenario record](https://gametora.com/umamusume/grand-masters) show that Global launched Grandmasters with Progenitors and Guides on December 1, 2026. Following the original Japanese sequence would have changed the borrow recommendation at exactly the wrong time.

**Scenario differences.** In [Trackblazer](https://gametora.com/umamusume/trackblazer), races fund shop purchases and earn grade points. In [Our Grand Concert](https://gametora.com/umamusume/our-grand-concert), friendship training yields two performance token types for lessons. In [Grandmasters](https://uma.guide/guides/grand-masters), training choices also affect fragments and Wisdom timing. A card ranking calculated for one scenario cannot simply be copied into the next.

**Current community starting points.** The [December 15 Grandmasters guide](https://uma.guide/guides/grand-masters) suggests the following families. These are candidate decks to test, not compulsory compositions.

| Starting point | Where to investigate further |
|---|---|
| 2 Speed, 2 Wit, Progenitors and Guides, 1 flexible slot | A useful baseline when both core stats need support |
| 2 Speed, 1 Wit, Progenitors and Guides, 2 flexible slots | Check whether Wit still holds up. Consider Stamina for longer races or a specific skill source. |
| 1 Speed, 3 Guts, 1 Wit, Progenitors and Guides | A sprint alternative when growth and collection make it feasible. Check the Speed shortfall risk. |

The same guide favors early friendship, specialty priority, skill points and relevant hints. Label these as strategy. No representative Global usage or win-rate dataset was verified for this report. Avoid presenting guide recommendations as popularity percentages or proven optimal decks.

## 4. Worked example — a Mile career that keeps missing Wit

**Illustrative account.** The player runs Grandmasters, usually reaches their Speed target with three Speed cards, has adequate endurance and repeatedly misses Wit. Their deck has 3 Speed, 1 Wit, 1 Power and a borrowed max-limit-break Progenitors and Guides. They own a level 30 zero-limit-break copy of that Group card, have a second usable Wit card and can borrow a maxed Wit Mejiro Ramonu. Assume all cards are legal for the trainee and the Speed card under consideration supplies no irreplaceable skill.

| Option | Five owned cards | Guest | Why try it |
|---|---|---|---|
| A. Smallest change | 2 Speed, 2 Wit, 1 Power | Maxed Progenitors and Guides | Replace the most dispensable Speed card with owned Wit. Preserve the stronger Group card and isolate the effect of one swap. |
| B. Reassign the guest | 2 Speed, 1 Wit, 1 Power, owned Progenitors and Guides | Maxed Wit Ramonu | Test if the owned second Wit card is weak. Keep the scenario interaction while gaining a strong Mile skill source. |
| C. Keep the original | 3 Speed, 1 Wit, 1 Power | Maxed Progenitors and Guides | Prefer this if Speed only barely reaches target or the lost card provides a critical skill. Check missed Wit training and Wisdom timing first. |

**Suggested first experiment.** Try A when the owned Wit card is credible and Speed has room to spare. Compare B if that Wit option is weak. If Speed falls short afterward, revisit the removed card or inheritance. No numerical stat gain is established by this example.

**Why B is a real tradeoff.** The [December card analysis](https://uma.guide/guides/release-schedule-december26) reports that even the base Group card retains its scenario utility. Higher unlocks add a Stamina bonus and eventually 10% Training Effectiveness at maximum level. Its [full card record](https://gametora.com/umamusume/supports/30137-ancestors-guides) also lists bonuses conditional on full bond. Losing 10 percentage points on that card does not mean losing 10% of all career stats.

**How B changes play.** [SSR Wit Ramonu](https://gametora.com/umamusume/supports/30134-mejiro-ramonu) gains four percentage points of Training Effectiveness per qualifying learned velocity skill, capped at five skills. Two qualifying skills give 8%, five give 20%. Her bonus applies when training with her. If a useful qualifying skill is already discounted, buying it early can help later training. Check the cost against waiting for hints and saving points for essential skills. Do not spend on five irrelevant skills just to fill a meter.

This example also shows why guest recommendations should be made alongside owned-card selection. If the player has no Group copy, option B disappears. If they already own a strong Ramonu, they can test A with her in the second Wit slot.

## 5. Career guidance that depends on the deck

A full turn-by-turn assistant needs current energy, mood, date, goals, available actions, training gains and failure chances, bond, skill points, hints and scenario state. Asking for all of that every turn risks making the companion more work than the game. Start with a short plan and optional help at difficult decisions.

| Moment | What the player sees | Information required |
|---|---|---|
| Career start | The deck's two priorities, a risk, and card-specific reminders | Saved deck, goal, assumed inheritance |
| Early career | If using Progenitors and Guides, look for early bond opportunities to help unlock outings. With Ramonu, consider useful velocity purchases. | Cards in deck and whether relevant effects are unlocked |
| Choosing the fifth fragment | “Your first fragment was red. Choose red here to guarantee red Wisdom when the tree fills. Compare the training you would give up.” | First fragment, count, next choices and desired Wisdom |
| Full tree | “Holding stops new fragments. Use now unless a better turn is close.” Flag red near Late December. | Date, color, training and race options |
| Final skill purchases | Check required recovery or course skills, discounts and remaining points. Identify hints that never arrived. | Actual skill list, costs and target |
| Finish | Compare result to the original goal. Offer one change or recommend another run with the same deck. | Final stats, missing skills and optional notes |

**Rules worth implementing exactly.** Eight fragments form a Wisdom. The first and fifth colors determine the candidates. If different, count only those two colors across all eight, with a 50/50 tie. The tree stops collecting at eight and resumes the turn after absorption. Red restores 50 energy, raises mood to Great and boosts race rewards by 35%, including the year-end race when used in Late December. Blue offers hints from eligible supports at the selected facility. Yellow enables friendship training there regardless of normal bond or specialty. See [GameTora’s mechanics](https://gametora.com/umamusume/grand-masters) and [uma.guide’s strategy and timing](https://uma.guide/guides/grand-masters).

For example, red / yellow / yellow / yellow / blue / yellow / blue / yellow yields **blue**, even with five yellow fragments. Red and blue are the only candidates. This makes a useful automated test and a short explanation for the player.

A guaranteed color does not guarantee a good decision. If the matching fragment comes from a risky action or sacrifices unusually strong training, present the cost. When the player has supplied only a fragment sequence, answer the color question alone.

## 6. Existing tools and the opening for this app

| Tool reviewed | Existing capability | Design implication |
|---|---|---|
| [Support Card Manager](https://mikevskater.github.io/uma-musume-card-tracker/) and [author's feature description](https://www.reddit.com/r/UmaMusume/comments/1ryznqj/uma_musume_support_card_manager_tracker_deck/) | Actual levels, collection tracking, guest support, search weights, skill filters and deck requirements | Closest overlap. A collection-aware deck finder by itself already exists. |
| [uma.guide Deck Builder](https://uma.guide/support-cards/deck-builder), [card comparison](https://uma.guide/support-cards/compare) and [training simulator](https://uma.guide/support-cards/training-simulator) | Deck bonuses, friendship odds, training placements and Grandmasters Wisdom previews | Use as cross-checks for individual calculations. Surface the reason to change a slot. |
| [Uma Stat Output](https://omni-.github.io/UmaStatOutput/) | Estimates whole-deck contribution and explains excluded effects such as energy, hints and race bonuses | State what estimates omit. Training output alone cannot value every card. |
| [UmaTools](https://github.com/daftuyda/UmaTools/blob/main/README.md) | Deck templates, hint analysis, skill optimization and screenshot workflows | Reuse the player's chosen goal throughout the career. |
| [GameTora event helper](https://gametora.com/umamusume/training-event-helper) and [UmatoMusume](https://github.com/akarindt/UmatoMusume) | Event lookup and Windows screen-text recognition respectively | Event lookup is useful but already served. Prioritize choices affected by the selected deck. |

The opportunity to test is continuity. Can a player go from “I keep missing Wit” to a defensible swap, a changed play plan and an informed next run without combining several tools? This review does not establish that no other product does so.

## 7. How I would build trustworthy recommendations

1. **Ask for as little as possible.** Start with current deck, trainee, scenario and one improvement. Let the user add a few substitutes, lock favorite cards and specify guests they can access. Offer a saved collection for repeat use. Mark missing inputs as unknown. Never silently assume a maxed collection.
2. **Remove impossible options.** Check Global availability, exact card version, level, limit breaks, guest availability, character conflicts and locks. Validate Group exceptions separately. If constraints conflict, identify the two conflicting choices. Distinguish access to a skill from certainty of receiving it.
3. **Compare whole decks.** First enumerate single swaps and guest changes, including moving a borrowed card to an owned copy. For a fresh build, generate candidates from scenario templates and alternative compositions. Retain cards that uniquely provide requested skills even when raw training scores are weak.
4. **Rank against the goal.** Protect required outcomes first. Then compare remaining stat deficits, useful skill access, energy and bond consistency, and scenario benefits. Reduce credit for gains beyond the target. Keep conditional bonuses separate from permanent effects. Prefer fewer changes when evidence is close.
5. **Show what would change the answer.** Present the recommendation, the closest alternative, the tradeoff, one in-career action and a confidence explanation. If the answer depends on unknown sparks or a card level, ask for that input before asking for the full inventory.
6. **Test before predicting.** Begin with transparent rules and qualitative comparisons. Later, compare candidate decks across repeated simulated runs under the same trainee, inheritance, strategy and random conditions. Report the fraction meeting all targets and the typical shortfall on misses. Validate against observed runs before displaying estimates as probabilities. A language model can word explanations while verified rules perform calculations.

For scale, even a hypothetical pool of 60 eligible owned cards has 5,461,512 five-card combinations before guest options. With 10 guests that is 54,615,120 combinations before filtering. Searching changes to a known deck first is both easier to explain and cheaper to evaluate.

## 8. Data, maintenance and boundaries

- **Separate three records.** Store card facts by Global card ID, actual level, conditional effects, unlock thresholds, skills, events and release window. Store strategy by scenario, goal, review date, evidence links and confidence. Store player information locally with export, edit and delete controls.
- **Treat each content update as a review point.** Compare releases with in-game Global notices, check changed cards against a second source, rerun known examples and retain the rules used for older careers. Label future projections separately. A stale strategy should display its review date.
- **Data access remains unresolved.** [Umapyoi's API documentation](https://documentation.umapyoi.net/) describes Japanese data. No official Global bulk feed or permission to redistribute third-party datasets was verified. For a prototype, author a small set of reviewed facts, use original UI and link to references. Verify rights and terms before importing datasets, text or artwork at scale.
- **Keep the companion independent.** The [Steam agreement for Umamusume](https://store.steampowered.com/eula/3224770_eula_0) restricts combining the service with other software, tools that affect the service and reverse engineering. Prefer a standalone browser app, manual entry and optional user-selected screenshots processed locally after review. Avoid game credentials, client modification, traffic interception and automated play. This is a conservative design choice, not confirmation that Cygames approves any companion. Review platform-specific terms before release.
- **Screenshot import is a separate experiment.** Verify art variants, level and limit breaks independently. Ask players to confirm uncertain matches. Discard raw images by default. A screenshot of one selected training cannot establish the gains of every alternative.

## 9. First prototype and validation

**Suggested format.** A mobile-friendly web app a player can keep beside the game on a phone or second monitor. Start with a small, explicitly labeled Global card pool including accessible SRs, event cards and SSRs at several unlock levels. Do not require an account.

**Three screens are enough to test the idea.**

1. **My deck** — trainee and goal, six slots, owned alternatives, borrow choices and optional previous result.
2. **What to change** — current deck versus one recommended change and one alternative. Explain why each wins or loses and what to watch during the career.
3. **Career** — reminders generated from the deck, optional Wisdom calculator, skill priorities and a short result log.

**Correctness checks before player tests**

| Test | Expected behavior |
|---|---|
| Same character appears in two ordinary support versions or as trainee | Reject the conflict and explain the slot involved |
| Player owns a low-level card with a higher unlocked cap | Use effects at the actual level |
| Group card absent from collection | Never suggest it in an owned slot. Evaluate it as guest if available. |
| Ramonu has 0, 2, 5 or 6 qualifying learned skills with unique active | Apply 0%, 8%, 20% and 20% conditional Training Effectiveness |
| Two possible Wisdom colors tie, third is more common | Show equal chances for the two eligible colors only |
| Necessary skill comes exclusively from the proposed outgoing card | Warn and preserve it if locked. Verify other sources before excluding the swap. |
| A new card is announced only for Japan | Exclude from currently playable Global decks |

**Player study.** Recruit a few beginners, returning players and experienced players with different collections. Have each compare their normal workflow with the prototype for the same goal. Record time to a playable deck, illegal or unavailable recommendations, whether they understand the tradeoff, and how often entering data interrupts play. Ask what they would do if the recommended guest were unavailable. That tests whether the explanation taught them anything.

**Outcome study.** Alternate baseline and suggested decks on comparable careers. Hold trainee, sparks and goal constant. Record whether the target was met without breaking protected stats, which critical skills arrived and the amount of manual input. Test coaching separately by keeping the deck fixed. Report sample sizes and uncertainty. If a simpler one-swap explanation performs as well as a complex search, keep the simpler product.

The first decision after testing is whether players value choosing the deck, understanding how to play it, or diagnosing a failed run most. That evidence should decide whether the next investment is deeper simulation, faster collection import or more detailed career guidance.
