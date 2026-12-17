"""Build the MSI Claude toolkit bundle: one combined local marketplace + per-plugin zips.

Usage: python3 -I build_bundle.py <src_dir> <out_dir>
"""
import json, os, shutil, subprocess, sys, zipfile

SRC, OUT = sys.argv[1], sys.argv[2]
EXCLUDE_DIRS = {".git", "node_modules", "test", "tests", "__tests__", ".github"}

# repo dir -> (github slug, upstream marketplace name, plugin filter or None for all)
UPSTREAM = {
    "garrytan_gstack": ("garrytan/gstack", None),
    "obra_superpowers": ("obra/superpowers", None),
    "openai_codex-plugin-cc": ("openai/codex-plugin-cc", None),
    "anthropics_financial-services-plugins": ("anthropics/financial-services-plugins", None),
    "anthropics_claude-for-legal": ("anthropics/claude-for-legal", None),
    "alirezarezvani_claude-skills": ("alirezarezvani/claude-skills", None),
    "coreyhaines31_marketingskills": ("coreyhaines31/marketingskills", None),
    "upstash_context7": ("upstash/context7", None),
    "anthropics_skills": ("anthropics/skills", {"document-skills"}),
    "anthropics_claude-plugins-official": ("anthropics/claude-plugins-official", {"frontend-design", "skill-creator"}),
    "heygen-com_hyperframes": ("heygen-com/hyperframes", {"hyperframes"}),
    "AgriciDaniel_claude-seo": ("AgriciDaniel/claude-seo", {"claude-seo"}),
    "JuliusBrussee_caveman": ("JuliusBrussee/caveman", None),
}

def ignore(dirpath, names):
    return [n for n in names if n in EXCLUDE_DIRS]

def sha(repo):
    return subprocess.check_output(["git", "-C", os.path.join(SRC, repo), "rev-parse", "HEAD"], text=True).strip()

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, ".claude-plugin"))
os.makedirs(os.path.join(OUT, "zips"))
entries, manifest, seen = [], [], set()

def add_entry(entry, plugin_dir, upstream, commit):
    # Names Claude Code reserves for Anthropic-published plugins.
    RENAME = {"claude-for-msft-365-install": "msft-365-install", "claude-seo": "seo-toolkit"}
    if entry["name"] in RENAME:
        entry["name"] = RENAME[entry["name"]]
        pjp = os.path.join(plugin_dir, ".claude-plugin", "plugin.json")
        if os.path.exists(pjp):
            pjd = json.load(open(pjp)); pjd["name"] = entry["name"]
            json.dump(pjd, open(pjp, "w"), indent=2)
    name = entry["name"]
    if name in seen:  # e.g. two different "marketing-skills"
        name = f"{name}-{upstream.split('/')[0].lower()}"
        entry["name"] = name
    seen.add(name)
    entry["source"] = "./" + os.path.relpath(plugin_dir, OUT)
    entries.append(entry)
    manifest.append({"plugin": name, "upstream": upstream, "commit": commit,
                     "path": entry["source"]})
    # Per-plugin zip with .claude-plugin/plugin.json at its root.
    zpath = os.path.join(OUT, "zips", f"{name}.zip")
    has_pj = os.path.exists(os.path.join(plugin_dir, ".claude-plugin", "plugin.json"))
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for root, dirs, files in os.walk(plugin_dir, followlinks=True):
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
            for f in files:
                full = os.path.join(root, f)
                if os.path.islink(full) and not os.path.exists(full):
                    continue
                z.write(full, os.path.relpath(full, plugin_dir))
        if not has_pj:
            pj = {k: v for k, v in entry.items() if k not in ("source", "strict", "category", "tags")}
            z.writestr(".claude-plugin/plugin.json", json.dumps(pj, indent=2))

for repo, (slug, only) in UPSTREAM.items():
    m = json.load(open(os.path.join(SRC, repo, ".claude-plugin", "marketplace.json")))
    commit = sha(repo)
    copied = set()
    for p in m["plugins"]:
        if only and p["name"] not in only:
            continue
        src = p.get("source")
        if not isinstance(src, str):
            print(f"  skip {p['name']} (external source {src.get('source')})")
            continue
        rel = os.path.normpath(src)
        if m.get("metadata", {}).get("pluginRoot") and not src.startswith("./"):
            rel = os.path.normpath(os.path.join(m["metadata"]["pluginRoot"], src))
        dst = os.path.join(OUT, "vendor", repo, rel)
        if rel not in copied:
            # copy only if no ancestor already copied
            if not any(rel == c or rel.startswith(c + os.sep) or c == "." for c in copied):
                if os.path.exists(dst):
                    shutil.rmtree(dst)
                shutil.copytree(os.path.join(SRC, repo, rel), dst, ignore=ignore, symlinks=True, dirs_exist_ok=True)
            copied.add(rel)
        add_entry(dict(p), dst, slug, commit)
    # licenses travel with the vendored tree
    for f in os.listdir(os.path.join(SRC, repo)):
        if f.upper().startswith(("LICENSE", "NOTICE")) and os.path.isfile(os.path.join(SRC, repo, f)):
            os.makedirs(os.path.join(OUT, "vendor", repo), exist_ok=True)
            shutil.copy(os.path.join(SRC, repo, f), os.path.join(OUT, "vendor", repo, f))

# Wrapper plugin: standalone skills that are not plugins upstream.
extra = os.path.join(OUT, "vendor", "msi", "msi-extra-skills")
os.makedirs(os.path.join(extra, ".claude-plugin"))
for repo, path in [("vercel-labs_skills", "skills/find-skills"),
                   ("vercel-labs_agent-skills", "skills/web-design-guidelines")]:
    shutil.copytree(os.path.join(SRC, repo, path), os.path.join(extra, "skills", os.path.basename(path)))
shutil.copy(os.path.join(SRC, "vercel-labs_skills", "LICENSE"), os.path.join(extra, "LICENSE-vercel-MIT"))
pj = {"name": "msi-extra-skills", "version": "1.0.0",
      "description": "find-skills (vercel-labs/skills) and web-design-guidelines (vercel-labs/agent-skills), MIT."}
json.dump(pj, open(os.path.join(extra, ".claude-plugin", "plugin.json"), "w"), indent=2)
add_entry(dict(pj), extra, "vercel-labs/skills + vercel-labs/agent-skills",
          f"{sha('vercel-labs_skills')} / {sha('vercel-labs_agent-skills')}")

# Wrapper plugin: the 3 MCP connectors (no secrets; OAuth or env var at runtime).
mcp = os.path.join(OUT, "vendor", "msi", "msi-mcp-connectors")
os.makedirs(os.path.join(mcp, ".claude-plugin"))
MCP_SERVERS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "mcp_servers.json")))
json.dump(MCP_SERVERS, open(os.path.join(mcp, ".mcp.json"), "w"), indent=2)
pj = {"name": "msi-mcp-connectors", "version": "1.0.0",
      "description": "Zapier, Perplexity and Apify MCP servers (vendor-hosted; OAuth or PERPLEXITY_API_KEY env var)."}
json.dump(pj, open(os.path.join(mcp, ".claude-plugin", "plugin.json"), "w"), indent=2)
add_entry(dict(pj), mcp, "vendor MCP endpoints", "n/a")

json.dump({"name": "msi-claude-toolkit",
           "owner": {"name": "MSI Global Logistics Procurement & Trade Ops"},
           "metadata": {"description": "Vendored, pinned copy of 8 plugins, 8 skills and 3 MCP connectors for Claude Code / Cowork on Amazon Bedrock."},
           "plugins": entries},
          open(os.path.join(OUT, ".claude-plugin", "marketplace.json"), "w"), indent=2)
json.dump(manifest, open(os.path.join(OUT, "MANIFEST.json"), "w"), indent=2)
print(f"{len(entries)} plugins")
