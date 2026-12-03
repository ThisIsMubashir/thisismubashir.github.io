# Third-party skills: sources

Copied unmodified from each upstream at the commit shown (fetched 2026-12-03). To update, re-copy from the upstream and bump the commit here. Licences travel with each project; keep the credit lines.

| Skill folder(s) | Upstream | Commit | Licence |
| --- | --- | --- | --- |
| `hallmark` | https://github.com/Nutlope/hallmark (`skills/hallmark`) | 04977e1 | MIT |
| `21st-ui` | https://github.com/21st-dev/magic-mcp (`skills/21st-ui`) | 6b5299e | ISC |
| `astryx` | https://github.com/meta/astryx (`plugins/astryx/skills/astryx`) | 4368cfe | MIT |
| `hairline-create`, `hairline-adopt` | https://github.com/lucasmarkes/hairline (`skills/`) | 034f4bf | MIT |
| `unslop` | https://github.com/heydamir/unslop (`skills/unslop`), by Damir Sokolovsky | 620163e | CC BY 4.0 |
| `gsap-*` (8 skills, official) | https://github.com/greensock/gsap-skills (`skills/`) | aed9cfd | MIT |
| `threejs-*` (13 skills) | https://github.com/cloudai-x/threejs-skills (`skills/`) | 0e18186 | MIT |
| `animejs`, `spline-interactive` | https://github.com/freshtechbro/claudedesignskills (`plugins/individual/*/skills/`) | 1da73fe | MIT |

## Notes from the safety read

- `hallmark/scripts/install-hook.mjs` adds a lint hook to `.claude/settings.json` **only if you run it**. `imagegen.mjs` sends prompts to Together AI using `TOGETHER_API_KEY`, and only runs if you call it.
- `21st-ui` drives the 21st.dev MCP server (`https://21st.dev/api/mcp`) and needs a free API key. Keep the key in local config, never in this repo.
- `astryx` tells the agent to run `npm i -g @astryxdesign/cli` when it needs the CLI. It also says to keep an existing app's UI stack unless you ask for Astryx.
- `threejs-asset-pipeline` runs `npx @gltf-transform/cli` for model optimisation.
- Nothing else makes network calls or runs shell commands.
