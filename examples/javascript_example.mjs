// Run Twitch & Kick Channel Scraper and print which channels are live.
// npm install apify-client
// export APIFY_TOKEN=...
// node javascript_example.mjs
import { ApifyClient } from 'apify-client';

if (!process.env.APIFY_TOKEN) throw new Error('Set APIFY_TOKEN first');
const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const input = {
    twitchChannels: ['shroud', 'https://www.twitch.tv/pokimane'],
    kickChannels: ['xqc', 'https://kick.com/adinross'],
    includeProfile: true,
    includeVideos: false,
    includeClips: false,
};

const run = await client.actor('duongtuanvu1111/twitch-kick-channel-scraper').call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

for (const row of items) {
    if (row.type !== 'channel') continue;
    const name = `${row.displayName} (${row.platform}, ${row.followers} followers)`;
    if (row.isLive) {
        console.log(`LIVE ${name}: ${row.streamTitle} [${row.streamCategory}], `
            + `${row.streamViewers} viewers since ${row.streamStartedAt} - ${row.url}`);
    } else {
        console.log(`     ${name}: offline`);
    }
}
