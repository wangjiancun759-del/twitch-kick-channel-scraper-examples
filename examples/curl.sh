#!/usr/bin/env bash
# Run Twitch & Kick Channel Scraper synchronously and print the result rows.
# Usage: export APIFY_TOKEN=...; bash curl.sh
set -euo pipefail
: "${APIFY_TOKEN:?Set APIFY_TOKEN first (Apify Console > Settings > API & Integrations)}"

curl -sS --fail-with-body -X POST \
  "https://api.apify.com/v2/acts/duongtuanvu1111~twitch-kick-channel-scraper/run-sync-get-dataset-items?clean=true" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "twitchChannels": ["shroud", "https://www.twitch.tv/pokimane"],
    "kickChannels": ["xqc", "https://kick.com/adinross"],
    "includeProfile": true,
    "includeVideos": false,
    "includeClips": false
  }'
echo
