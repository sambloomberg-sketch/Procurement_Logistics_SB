# Claude toolkit: plugins, skills and MCP connectors

This repo turns on a curated set of Claude Code plugins, skills and MCP
connectors. A vendored, pinned copy of the same set (`msi-claude-toolkit.zip`,
kept in Google Drive) can be imported where Claude runs on **Amazon Bedrock**
as a third-party (3P) provider.

`MANIFEST.json` lists every plugin in that bundle with its upstream repository
and the exact commit it was copied from.

## What is included

| # | Item | Source | In this repo |
|---|------|--------|--------------|
| **Plugins** | | | |
| 1 | gstack | `garrytan/gstack` | on (installer; `/gstack:gstack-setup` clones the full toolkit from GitHub) |
| 2 | superpowers | `obra/superpowers` | on |
| 3 | codex | `openai/codex-plugin-cc` | **off**: sends code and prompts to OpenAI |
| 4 | financial-services | `anthropics/financial-services-plugins` | 6 vertical plugins on; agent, LSEG, S&P and M365 plugins off |
| 5 | claude-for-legal | `anthropics/claude-for-legal` | 10 practice-area plugins on; law-student, legal-clinic, CoCounsel off |
| 6 | claude-skills | `alirezarezvani/claude-skills` (121 plugins) | finance, product and PM skills on; the rest are listed but not enabled |
| 7 | marketingskills | `coreyhaines31/marketingskills` | on |
| 8 | context7 | `upstash/context7` | **off**: sends queries to Upstash |
| **Skills** | | | |
| 1 | frontend-design | `anthropics/claude-plugins-official` | on |
| 2 | find-skills | `vercel-labs/skills` (MIT) | `.claude/skills/find-skills` |
| 3 | skill-creator | `anthropics/claude-plugins-official` | on |
| 4 | office skills (docx, pptx, xlsx, pdf) | `anthropics/skills` (`document-skills`) | on |
| 5 | hyperframes | `heygen-com/hyperframes` | on |
| 6 | claude-seo | `AgriciDaniel/claude-seo` | on (named `seo-toolkit` in the Bedrock bundle) |
| 7 | web-design-guidelines | `vercel-labs/agent-skills` (MIT) | `.claude/skills/web-design-guidelines` |
| 8 | caveman | `JuliusBrussee/caveman` | on |
| **MCP connectors** | | | |
| 1 | Zapier | `https://mcp.zapier.com/api/v1/connect` (OAuth) | `.mcp.json` |
| 2 | Perplexity | `npx @perplexity-ai/mcp-server` (needs `PERPLEXITY_API_KEY`) | `.mcp.json` |
| 3 | Apify | `https://mcp.apify.com` (OAuth, telemetry off) | `.mcp.json` |

To turn on an item that is off, set it to `true` in `.claude/settings.json`
or run `/plugin` in Claude Code. MCP servers in `.mcp.json` ask each user for
approval the first time, and they sign in with their own account. No keys are
stored in the repo.

## Importing the bundle on Amazon Bedrock

Download `msi-claude-toolkit.zip` from Drive and unzip it, for example to
`/opt/msi-claude-toolkit`. It contains:

- `.claude-plugin/marketplace.json`: a single local marketplace with all 166
  plugins (the 8 plugin sets above, the skills, and two MSI wrappers:
  `msi-extra-skills` for find-skills and web-design-guidelines, and
  `msi-mcp-connectors` for Zapier, Perplexity and Apify).
- `vendor/`: the plugin files, copied from the pinned commits, with each
  project's LICENSE.
- `zips/`: one `.zip` per plugin, each with `.claude-plugin/plugin.json` at the
  root, for tools that import plugins one file at a time.

### Claude Code with Bedrock

```bash
export CLAUDE_CODE_USE_BEDROCK=1
export AWS_REGION=us-east-1          # your Bedrock region
claude plugin marketplace add /opt/msi-claude-toolkit
claude plugin install superpowers@msi-claude-toolkit
claude plugin install document-skills@msi-claude-toolkit
# ...repeat for each plugin you want, or browse with /plugin
```

The plugins don't depend on the model provider, so they behave the same on
Bedrock. The exceptions are anything that calls an outside service: codex
(OpenAI), context7 (Upstash), the MCP connectors, and gstack's setup step
(GitHub). These need network access from the Bedrock machine.

To give every user on a machine the marketplace without the `add` step, an
admin can declare it in managed settings:

```json
{
  "extraKnownMarketplaces": {
    "msi-claude-toolkit": {
      "source": { "source": "directory", "path": "/opt/msi-claude-toolkit" }
    }
  }
}
```

### Claude Desktop or Cowork with Bedrock

Upload the per-plugin files from `zips/` through your organization's plugin
management. Start with `msi-mcp-connectors.zip`, `msi-extra-skills.zip`,
`document-skills.zip` and the plugins your team will use.

## Refreshing the bundle

The repo's GitHub marketplaces track upstream automatically. The Bedrock
bundle is a snapshot. To refresh it, re-clone the upstream repos and rebuild
with `build_bundle.py`, then compare the new `MANIFEST.json` commits with this
one before replacing the Drive copy.
