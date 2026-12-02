# Skill blueprint
`skill/damo-shorts/SKILL.md` is our own skill (rules rewritten from our study, no third-party files).
Install: claude.ai > Settings > Capabilities > Skills, upload a zip of the `damo-shorts` folder (`cd skill && zip -r damo-shorts.zip damo-shorts`).
Automation: `.github/workflows/script-check.yml` (needs repo secret YOUTUBE_API_KEY).
Update loop: change the rules in the repo first, then re-upload the zip.
