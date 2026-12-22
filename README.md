# dopedesign

A design skill for Claude. You type one line, you get the whole website.

[![The dopedesign website](media/preview.jpg)](https://dopedesign.vercel.app)

## Install

```
npx skills add cheesesocrates/dopedesign
```

In Claude Code you can also add it as a plugin:

```
/plugin install dopedesign --marketplace cheesesocrates/dopedesign
```

Or copy `skills/dopedesign` into `~/.claude/skills/` and restart Claude.

## Use

```
/dopedesign Build a website for a ramen bar. It's for people who eat late. The one thing they should do is book a table.
/dopedesign Build a portfolio for a wedding photographer. It's for couples who hate posing. The one thing they should do is ask about a date.
/dopedesign Build a landing page for a running app. It's for people who have quit twice. The one thing they should do is start day one.
```

Say what the site is, who it's for and the one thing visitors should do. It picks the idea, the type and the motion, then builds the page. It has separate notes for 17 kinds of site, from portfolios and shops to SaaS, events and games.

See it with and without the skill at [dopedesign.vercel.app](https://dopedesign.vercel.app).

## What it runs

The skill is Markdown notes and one small Node script, `bank/combine.mjs`. The script picks the type, colour, layout and motion for each build. It reads the notes in this repo and the `design` notes of your earlier builds, so it doesn't repeat itself, and it saves each finished build's choices to a local file, `bank/history.jsonl`. The script sends nothing anywhere and needs no account or key.

While it works, Claude may look at a few live websites in your genre for reference, using whatever browser or search you already gave it.

It collects no data.

## Help

If `/dopedesign` doesn't show up, restart Claude. If it picks a look you don't want, say so in the brief: your words always win over the skill's defaults. For anything else, [open an issue](https://github.com/cheesesocrates/dopedesign/issues).

## Sponsor

Email [ayanarsalan023@gmail.com](mailto:ayanarsalan023@gmail.com?subject=Sponsoring%20dopedesign) and your name goes on the site.

MIT licensed.
