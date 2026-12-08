# Twitch & Kick Channel Scraper: API examples

These are examples for calling the [Twitch & Kick Channel Scraper](https://apify.com/duongtuanvu1111/twitch-kick-channel-scraper) Apify actor from curl, Python, JavaScript and n8n.

The actor scrapes Twitch and Kick channels in one run and returns the same fields for both platforms: followers, live status, live viewers, current stream title and category, bio, avatar and creation date, plus optional recent VODs and top clips. You don't need a browser, a login or an API key.

This repo contains only client examples. The actor runs on Apify.

## Quick start

1. Create an Apify account and copy your API token from **Console > Settings > API & Integrations**.
2. Export it:

   ```bash
   export APIFY_TOKEN=your_token_here
   ```

3. Run any example:

   ```bash
   bash examples/curl.sh

   pip install apify-client
   python examples/python_example.py

   npm install apify-client
   node examples/javascript_example.mjs
   ```

All examples read the token from `APIFY_TOKEN`. Never commit your token.

## Input

```json
{
    "twitchChannels": ["shroud", "https://www.twitch.tv/pokimane"],
    "kickChannels": ["xqc", "https://kick.com/adinross"],
    "includeProfile": true,
    "includeVideos": false,
    "includeClips": false
}
```

| Field | Meaning | Default |
| --- | --- | --- |
| `twitchChannels` | Twitch logins (`shroud`, `@shroud`) or channel URLs. | none |
| `kickChannels` | Kick slugs (`xqc`) or channel URLs. | none |
| `includeProfile` | One `channel` row per channel. | `true` |
| `includeVideos` / `maxVideos` | Recent VODs per channel (1-100). | `false` / 10 |
| `includeClips` / `maxClips` | Top clips per channel (1-100). | `false` / 10 |
| `clipsPeriod` | `LAST_DAY`, `LAST_WEEK`, `LAST_MONTH` or `ALL_TIME`. | `LAST_WEEK` |
| `proxyConfiguration` | Apify Proxy, used only for Kick requests. Turn it on if Kick returns 403. | off |
| `twitchClientId` / `twitchClientSecret` | Optional. Your own Twitch app, to use the official Helix API. `followers` is then `null`. | none |

## Output rows

Every row has `type` (`channel`, `video` or `clip`) and `platform` (`twitch` or `kick`).

| `type` | Fields |
| --- | --- |
| `channel` | `channel`, `id`, `displayName`, `url`, `followers`, `isLive`, `streamTitle`, `streamCategory`, `streamViewers`, `streamStartedAt`, `description`, `avatar`, `createdAt` |
| `video` / `clip` | `channel`, `id`, `title`, `views`, `durationSeconds`, `createdAt`, `url`, `thumbnail`, `category` |

The `stream*` fields are `null` when the channel is offline. The actor does not keep history between runs, so to alert only once per stream, filter on `isLive = true` and `streamStartedAt` later than your schedule interval ago.

## What's inside

- `examples/curl.sh` runs the actor synchronously and prints the rows.
- `examples/python_example.py` uses `apify-client` and prints which channels are live.
- `examples/javascript_example.mjs` is the same example with the JavaScript client.
- `n8n/workflow.json` is an n8n workflow that checks every 15 minutes and posts to Slack when a channel has just gone live.
- `INTEGRATION.md` explains how to set up n8n, Make, Zapier or webhooks, and Google Sheets.

## Pricing

$2.50 per 1,000 rows (one row is one channel, VOD or clip), plus Apify platform usage. Proxy traffic, if you turn it on, is billed to your Apify account. See the [store page](https://apify.com/duongtuanvu1111/twitch-kick-channel-scraper).

## Links

- Actor: https://apify.com/duongtuanvu1111/twitch-kick-channel-scraper
- Apify API docs, run actor synchronously: https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
- Apify Schedules: https://docs.apify.com/platform/schedules
