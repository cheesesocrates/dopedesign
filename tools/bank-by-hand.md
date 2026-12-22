# Design-type bank: the catalog of design types the skill combines

The bank is every design type the skill knows (frames, footers, motion voices, hovers, heading entries, signature shapes, motion patterns, moves, display type routes and more), each with the genres it fits and what it pairs with or conflicts with. You pick a combination that fits the genre, breaks no rule below, and is as far as possible from every site built before. `../references/page-choices.md` has the same options in prose.

## Files

- `slots.json`: the slots. **core** (frame, footer, voice, hover, heading) and **site** (nav, palette, layout) go on the `Choices:` line, one each. **suggest** and **open** are the other parts of the page. **calm_genres** never get `loud` entries.
- `entries/<slot>.json`: one file per slot. Read `summary` for what a visitor sees and `how` for the numbers to build it with.

## Fields that decide a pick

- `status`: only `active` entries are picked. Never a `banned` one.
- `fits` and `avoid`: genre names, the same as the files in `../references/genres/`.
- `conflicts`: never on the same site. `requires_any`: only with at least one of these. `pairs`: good together.
- `bordered`, `classy`, `loud`, `rare`, `opt_in`: left out unless the brief gives a reason (see step 1).

## How to pick the Choices line

1. **Make a shortlist per slot**, in file order: `active` entries whose `fits` names this genre. Leave out:
   - `opt_in: "apple"` entries, unless the brief asks for an Apple look. If it does, they win their slot.
   - `classy` entries, unless the brand itself must read classy (luxury, heritage). Even then they come last.
   - `loud` entries in a calm genre, unless the brief asks for loud.
   - `bordered` and `rare` entries, unless this brand gives a reason. Write that reason in the direction.
2. **Leave out what was just used.** Find the `Choices:` line in every `DIRECTION.md` in the project, and in earlier sites in this conversation. Footer, voice, nav, palette and layout may not repeat the previous site.
3. **Don't take your favourite. Count to it.** Going with the first thing that comes to mind makes every site come out alike. Spell the site's name, starting again when it runs out: the first letter is for the first slot, the second for the next, and so on. Each letter's place in the alphabet (a = 1) plus today's day of the month is how many places to count down that slot's shortlist, wrapping round at the end. That is line one. Add 1 to every count for line two, and 2 for line three.
4. **Repair each line.** If two picks conflict, or a `requires_any` isn't met, move the later slot to the next entry on its shortlist until the line holds.
5. **Compare with every earlier site**, rejected ones included. The five core choices may share at most two. If a line shares more, move the footer or the voice on by one and check again.
6. **Choose** the line of the three that serves this brief best. You may swap one core choice for an entry from outside the genre, or up to three if the user asked for something completely different. Check steps 4 and 5 again after any swap.
7. Pick the remaining parts (hero, scroll, cursor, loader, transition, colour, imagery, signature, two patterns, one move, one type route) the same way. The signature shape is only a starting point: the moment still comes from the brand's own object and verb (`../references/signature-motion.md`).

A palette on the same tone (light, dark, colour) as the last two sites should lose to another tone. If a slot has no entry left for this genre, use the genre file's own default.

## Keeping track

The `Choices:` line in the project's `DIRECTION.md` is the record. Once the user has seen the build, add a line under it: `Verdict: kept`, `Verdict: rejected` or `Verdict: built`. A rejected build still counts, so the next site can't come out like it either. Nothing is saved outside the project.

## Parts of a site, and where each lives

| Part | Slot(s) |
|---|---|
| First screen | `hero`, plus `loader` for the first visit |
| Header and navigation | `nav` |
| Scrolling | `scroll` (feel and what rides on it), `pattern` (scroll-driven pieces), `layout` (rhythm) |
| Section and page changes | `transition` |
| Pointer | `cursor`, `hover` |
| Headings | `heading`, `type` |
| Colour and pictures | `colour`, `imagery` |
| The one moment | `signature` |
| The end | `footer` |
| Overall motion | `voice` |
