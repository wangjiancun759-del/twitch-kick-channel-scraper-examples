# Integration guide

This guide covers four ways to send the output of [Twitch & Kick Channel Scraper](https://apify.com/duongtuanvu1111/twitch-kick-channel-scraper) to Slack, email or Google Sheets, so you hear when a streamer goes live and can track follower counts on both platforms.

Every option relies on the same fields in the output:

- Live status is in rows where `type` is `channel`. Use `isLive`, `displayName`, `platform`, `streamTitle`, `streamCategory`, `streamViewers`, `streamStartedAt` and `url` in the message.
- Follower tracking uses `platform`, `channel`, `displayName` and `followers` from the same rows.

The actor does not keep history between runs. Each run reports the current state, so a filter on `isLive` alone posts again on every run while the stream lasts. To alert once per stream, also require that `streamStartedAt` is later than your schedule interval ago (for example 15 minutes for a 15-minute schedule).

You only need profile rows for alerts. Leave `includeVideos` and `includeClips` off, because every row is billed.

## n8n (import the workflow)

1. In n8n, create a credential of type **Header Auth**. Set **Name** to `Authorization` and **Value** to `Bearer <your Apify token>`. You'll find the token in Apify Console under **Settings > API & Integrations**.
2. Create a **Slack** credential if you don't have one.
3. Go to **Workflows > Import from File** and pick `n8n/workflow.json`.
4. Open the **Run Twitch & Kick Channel Scraper** node, select your Header Auth credential, and edit the channel lists in the JSON body.
5. Open the **Post to Slack** node, select your Slack credential, and change `#stream-alerts` to your channel.
6. Click **Execute workflow** once to check the output.
7. Activate the workflow. It runs every 15 minutes. If you change the interval, change `minutes: 15` in the **Just went live?** node to match. The HTTP node waits up to 300 seconds, and each channel takes about a second.

To send email instead, replace the Slack node with a **Send Email** or **Gmail** node and use the same expressions.

## Make (HTTP module)

1. Create a scenario. Its schedule (for example every 15 minutes) is set in step 6.
2. Add the **HTTP > Make a request** module:
   - URL: `https://api.apify.com/v2/acts/duongtuanvu1111~twitch-kick-channel-scraper/run-sync-get-dataset-items?clean=true`
   - Method: `POST`
   - Headers: `Authorization` = `Bearer <your Apify token>`
   - Body type: `Raw`, content type `JSON (application/json)`
   - Request content: `{"twitchChannels": ["shroud"], "kickChannels": ["xqc"], "includeProfile": true}`
   - Parse response: `Yes`
   - Timeout: `300`
3. Add **Flow Control > Iterator** and map the response `Data` array into it, so each row becomes one bundle.
4. Add a filter between the Iterator and the next module with the condition `isLive` equals `true` AND `streamStartedAt` (date) is later than `{{addMinutes(now; -15)}}`.
5. Add **Slack > Create a Message** (or **Email > Send an email**). Use the message text `{{displayName}} is live on {{platform}}: {{streamTitle}} ({{streamCategory}}, {{streamViewers}} viewers) {{url}}`.
6. Run the scenario once to check it, then turn scheduling on.

Make also has an official **Apify** app. With it, you can use **Run a Task** followed by **Get Dataset Items** instead of the raw HTTP module.

## Zapier or any webhook (Apify integrations)

With this option, Apify runs the schedule and pushes to you when a run finishes.

1. In Apify Console, save the actor as a task with your channel lists and only `includeProfile` on.
2. Create a schedule under **Schedules > Create new**, set it to every 15 minutes (or what you need), and add the task.
3. Open the task's **Integrations** tab. You have two choices:
   - **Zapier**: use the Apify app in Zapier with the trigger **Finished Task Run**, then the action **Fetch Dataset Items**. Filter on `isLive = true` and a recent `streamStartedAt`, then send to Slack, Gmail or any other Zapier app.
   - **HTTP webhook**: add a webhook for the event `Run succeeded` that points to your own URL. The default payload includes `resource.defaultDatasetId`. Your endpoint then fetches `GET https://api.apify.com/v2/datasets/{datasetId}/items?clean=true` with the `Authorization: Bearer` header and filters the rows.
4. Apify's own **Slack** and **Email** integrations on the same tab can notify you when a run finishes. They report the run, not each streamer, so use Zapier, Make or n8n if you want one message per stream.

## Google Sheets (follower log across Twitch and Kick)

A sheet with one line per channel per day gives you a free growth chart for both platforms.

1. Set up a daily task with your Twitch and Kick channels and only `includeProfile` on.
2. In n8n, Make or Zapier, take the run output (using any of the methods above) and keep the rows where `type` is `channel`.
3. Add a **Google Sheets > Append row** step with these columns: run date, `platform`, `channel`, `displayName`, `followers`, `isLive`, `streamViewers`, `streamCategory`. The rows have no run timestamp, so use the date from your automation tool (for example `{{ $now }}` in n8n).
4. Optionally, turn on `includeClips` with `clipsPeriod: LAST_DAY` and send `clip` rows to a second tab with `platform`, `channel`, `title`, `views`, `durationSeconds`, `createdAt` and `url`.
5. Chart `followers` over the run date per channel.

If you use your own Twitch Client ID and Secret, `followers` is `null` for Twitch channels. Leave those fields empty for a follower log.

If you don't use an automation tool, Apify's **Google Drive** integration can export each run's dataset as a file. Appending to a single sheet needs one of the tools above.
