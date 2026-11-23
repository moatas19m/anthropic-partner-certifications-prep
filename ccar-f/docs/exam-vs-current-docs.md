# Where the exam guide and today's docs disagree

The CCAR-F guide was written against the product as it was in mid-2026. Claude Code and the API have moved since then, and the flashcards record both versions. **On the exam, answer the way the guide frames it.** In real work, follow the current docs.

| Topic | How the exam guide frames it | What current docs say (Nov 2026) |
|---|---|---|
| Spawning subagents | The tool is called **Task** | Renamed to **Agent** |
| `allowed-tools` in skills and commands | Restricts which tools can be used | Pre-approves those tools so they run without a prompt. Use `disallowed-tools` to remove tools |
| Who spawns subagents | Only the coordinator spawns. Subagents can't spawn their own | Subagents can now nest |
| Forcing a tool | `tool_choice` with a specific tool guarantees that tool is called | Forcing a specific tool is rejected on the newest models, and has never worked with extended thinking. Check the tool-use docs for the current model |

## Facts checked against the docs that the kit relies on

**Hooks**
- A PreToolUse `deny` still blocks under `bypassPermissions`. Hooks are the deterministic enforcement layer.
- PreToolUse can rewrite tool input (`updatedInput`). PostToolUse can rewrite MCP tool output (`updatedMCPToolOutput`). The rule of thumb: control the action **before**, fix the data **after**.

**CLAUDE.md and memory**
- Nested CLAUDE.md files in subdirectories load on demand, when Claude reads files there.
- `@imports` load at launch and can go up to 4 hops deep.
- `CLAUDE.local.md` holds personal, project-only notes that aren't committed.

**Skills and commands**
- When a skill and a command share a name, the skill wins.
- Useful frontmatter fields: `disable-model-invocation`, `user-invocable`, and `context: fork`.

**MCP**
- Scope precedence: local > project > user.
- Headless `-p` runs load `.mcp.json` servers without asking for approval. Use `--strict-mcp-config` or `--bare` to control this.
- `.mcp.json` supports `${VAR:-default}` expansion.
- A warning appears when tool output passes 10k tokens. `MAX_MCP_OUTPUT_TOKENS` defaults to 25k.

**CLI and CI**
- `--bare` is a minimal mode that skips auto-discovery of hooks, skills, plugins, MCP servers and CLAUDE.md, which is useful for reproducible CI.
- `--output-format json` with a schema returns a `structured_output` field.
- Scope Bash permissions with patterns, e.g. `--allowedTools "Bash(git diff *)"`. `--permission-mode dontAsk` auto-denies anything that isn't pre-approved.
- `--append-system-prompt` adds to the default prompt. `--system-prompt` replaces it.
- `--resume <name>` resumes a named session. `--continue` resumes the most recent one.
- Forking a session branches the conversation, not the filesystem. Session files are local to the machine.

**Agent SDK**
- `setting_sources` must include `"project"` for the SDK to load CLAUDE.md and project settings.
- `.claude/settings.local.json` holds personal settings that aren't committed.

**Message Batches API**
- 50% cost discount. Batches can take up to 24 hours and expire after that.
- Limits: 100,000 requests or 256 MB per batch. Results are kept for 29 days and can come back in any order, so match them by `custom_id`.
- Errored and expired requests aren't billed. An `invalid_request_error` must be fixed before you resubmit.
- Batches support tool definitions and multi-turn history, but not a client-side tool loop. Each request is a single turn, so batches suit offline work, not interactive agents.

Sources for each item are in [sources.md](sources.md).
