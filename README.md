[![I one-shotted this website with /dopedesign](media/preview.jpg)](https://dopedesign.vercel.app)

# dopedesign

**Better than every other design repo ever.** Type one line, get a whole website with its own idea, its own type and motion that only makes sense there.

It's a free web design skill for Claude Code. It also installs in Cursor, Codex and Gemini CLI.

```
npx skills add cheesesocrates/dopedesign
```

[See it live](https://dopedesign.vercel.app) · [Install](#install) · [Use it](#use-it) · [How it works](#how-it-works) · [Sponsor](#sponsors)

## Same prompt, with and without

![The same site made twice, without the skill on the left and with dopedesign on the right](media/before-after.webp)

Both made by Opus 5.5 on medium, from this prompt:

> A website for an open-source command-line tool that turns a folder of Markdown into a docs site. As you scroll, the raw Markdown sheets slide into a browser window and render into the finished page.

More pairs, full size, at [dopedesign.vercel.app](https://dopedesign.vercel.app).

## What you get

- **One idea, not a template.** Every site gets a moving moment that comes from the brand's own story. Never the usual big headline, three cards and a logo wall.
- **A different look each time.** It remembers what it built before and steers the next site away from it.
- **A finished page.** It checks its own work on phone and desktop and fixes overlaps before it calls it done.

## Install

One line, for Claude Code, Cursor, Codex and Gemini CLI:

```
npx skills add cheesesocrates/dopedesign
```

Or as a Claude Code plugin:

```
/plugin install dopedesign --marketplace cheesesocrates/dopedesign
```

It's written for Claude and made with Claude. It installs in the others too, but no full site has been built there yet, so tell us how it goes.

## Use it

Say what the site is, who it's for, and the one thing visitors should do.

```
/dopedesign Build a website for a ramen bar. It's for people who eat late. They should book a table.
```

```
/dopedesign Build a portfolio for a wedding photographer. It's for couples who hate posing. They should ask about a date.
```

```
/dopedesign Build a landing page for a running app. It's for people who have quit twice. They should start day one.
```

Your words always win. If you want a certain colour, font or mood, say so and it follows you.

## How it works

1. **It works out what kind of site it is.** There are separate notes for [17 kinds](skills/dopedesign/references/genres), from portfolios and shops to SaaS, events and games.
2. **It finds the one moment** people will remember, then writes a short direction before any code.
3. **It picks the parts from a [design bank](skills/dopedesign/bank)** of navs, footers, layouts, palettes, type and motion, and skips what clashes or was just used.
4. **It builds, then judges its own work** against [a list of things it must never ship](skills/dopedesign/SKILL.md#never-ship-these-memorise-them), like tilted stickers, boxed card grids and glowing blobs.

<details>
<summary>What it runs on your computer</summary>

<br>

Written notes and one small Node script, [`combine.mjs`](skills/dopedesign/bank/combine.mjs), which picks the parts. The script reads the notes in this repo and the design notes of your earlier builds, and saves each finished build's choices to a local file, `bank/history.jsonl`. It sends nothing anywhere and needs no account or key.

While it works, your agent may look at a few live websites for reference, using whatever browser or search you already gave it.

</details>

## Sponsors

<!-- One sponsor per line between these two marks, like: - [Name](https://their-site.com)
     dopedesign.vercel.app reads this list, so the name shows there too within minutes. -->
<!-- sponsors:start -->
<!-- sponsors:end -->

**Get your name here.** It goes on this page and on [the website](https://dopedesign.vercel.app/#sponsor), with your link.

Email [ayanarsalan023@gmail.com](mailto:ayanarsalan023@gmail.com?subject=Sponsoring%20dopedesign) with your name, your link and what you make. Or chip in on [Patreon](https://www.patreon.com/cw/Ayaonh).

## Help out

- **Star the repo** if it made you something good. That's how other people find it.
- **Made a site with it?** [Show it in an issue](https://github.com/cheesesocrates/dopedesign/issues/new?template=made-with-dopedesign.md).
- **Something broke or looks generic?** [Open an issue](https://github.com/cheesesocrates/dopedesign/issues/new) with your prompt and a screenshot. Pull requests are welcome.

If `/dopedesign` doesn't show up after installing, restart your agent.

## License

[MIT](LICENSE). Use it for anything, paid work included.
