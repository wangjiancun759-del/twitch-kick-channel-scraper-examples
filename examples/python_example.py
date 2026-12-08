"""Run Twitch & Kick Channel Scraper and print which channels are live.

pip install apify-client
export APIFY_TOKEN=...
python python_example.py
"""
import os

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

run_input = {
    "twitchChannels": ["shroud", "https://www.twitch.tv/pokimane"],
    "kickChannels": ["xqc", "https://kick.com/adinross"],
    "includeProfile": True,
    "includeVideos": False,
    "includeClips": False,
}

run = client.actor("duongtuanvu1111/twitch-kick-channel-scraper").call(run_input=run_input)

for row in client.dataset(run["defaultDatasetId"]).iterate_items():
    if row["type"] != "channel":
        continue
    name = f"{row['displayName']} ({row['platform']}, {row['followers']} followers)"
    if row["isLive"]:
        print(f"LIVE {name}: {row['streamTitle']} [{row['streamCategory']}], "
              f"{row['streamViewers']} viewers since {row['streamStartedAt']} - {row['url']}")
    else:
        print(f"     {name}: offline")
