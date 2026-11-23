// CCAR-F flashcards. WEAK = focus task statements (the most commonly missed in practice). bs = common-trap cards.
window.WEAK = ["1.3","1.7","5.2","3.2","3.5","2.5","3.6","4.3","1.5","5.5"];
window.DOMS = {1:["Agentic Architecture & Orchestration",27],2:["Tool Design & MCP Integration",18],3:["Claude Code Configuration & Workflows",20],4:["Prompt Engineering & Structured Output",20],5:["Context Management & Reliability",15]};
window.TASKS = {"1.1":"Agentic loops","1.2":"Multi-agent orchestration","1.3":"Subagent invocation & context passing","1.4":"Workflow enforcement & handoff","1.5":"Agent SDK hooks","1.6":"Task decomposition strategies","1.7":"Session state & resumption","2.1":"Tool interface design","2.2":"Structured error responses","2.3":"Tool distribution & tool_choice","2.4":"MCP server integration","2.5":"Built-in tools","3.1":"CLAUDE.md hierarchy & organisation","3.2":"Slash commands & skills","3.3":"Path-specific rules","3.4":"Plan mode vs direct execution","3.5":"Iterative refinement","3.6":"CI/CD integration","4.1":"Explicit criteria","4.2":"Few-shot prompting","4.3":"Structured output via tool use","4.4":"Validation, retry & feedback loops","4.5":"Batch processing","4.6":"Multi-instance & multi-pass review","5.1":"Context window management","5.2":"Escalation & ambiguity","5.3":"Error propagation","5.4":"Codebase exploration & degradation","5.5":"Human review & confidence calibration","5.6":"Provenance & multi-source synthesis"};
// k: concept | case | trap | compare | recall.  bs: a common trap (a misconception people tend to hold confidently).
window.CARDS = [
/* ---------------- Domain 1 ---------------- */
{t:"1.1",k:"concept",f:"What drives an agentic loop's control flow?",b:"The `stop_reason` on each response. If it's `tool_use`, run the requested tools, append the results, and call the model again. If it's `end_turn`, the task is done. The model chooses which tools to call; your code doesn't walk a predefined decision tree.",
ex:`while True:
    resp = client.messages.create(model=M, tools=TOOLS, messages=history)
    history.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason == "end_turn":
        break
    if resp.stop_reason == "tool_use":
        results = [run(b) for b in resp.content if b.type == "tool_use"]
        history.append({"role": "user", "content": results})`},
{t:"1.1",k:"trap",f:"Name three wrong ways to decide that an agent is 'done'.",b:"(1) Parsing the reply for phrases like 'I'm finished'. (2) Using an iteration cap as the main stop condition. (3) Treating any reply that contains text as final. A turn cap such as `max_turns` is only a safety net. The real signal is `stop_reason`.",tr:"An option that says 'stop after N iterations' or 'check whether the reply contains a final answer' is the anti-pattern."},
{t:"1.1",k:"recall",f:"Where do tool results go, and why must you resend the whole history every time?",b:"Tool results go in the next `user` message as `tool_result` blocks, each with the `tool_use_id` of the call it answers. The Messages API is stateless, so every request carries the full conversation so far."},
{t:"1.1",k:"recall",f:"Besides `tool_use` and `end_turn`, which `stop_reason` values should a robust loop handle?",b:"`max_tokens`: the output was cut off, so continue or raise the limit; don't treat it as done. `stop_sequence`: a custom stop sequence was hit. `pause_turn`: a long-running server-side tool paused, so send the content back to let it continue. `refusal`: the model declined, so handle it explicitly."},

{t:"1.2",k:"concept",f:"Describe the hub-and-spoke (coordinator–subagent) pattern.",b:"The coordinator owns all routing, all communication between subagents, and all error handling. Subagents never talk to each other directly. Everything flows through the hub, which gives you one place to observe, retry and combine results."},
{t:"1.2",k:"case",f:"A research report covers only one sub-area of the question, yet every subagent did its own task well. Where's the bug?",b:"In the coordinator's decomposition: it scoped the work too narrowly. The subagents covered exactly what they were given. Fix the decomposition (and add a coverage check), not the subagents.",tr:"Options that blame the search tool, synthesis or context limits are distractors when the logs say the subagents performed well."},
{t:"1.2",k:"concept",f:"How should a coordinator's system prompt be written, and how does it handle gaps?",b:"State goals and quality criteria, not a step-by-step procedure, so the coordinator can pick and scope subagents for each query (one subagent for a simple question, several for a complex one). Then iterate: evaluate the output, re-delegate the specific gaps, re-synthesise, and stop when the quality criteria are met."},

{t:"1.3",k:"concept",f:"What does a freshly spawned subagent know about the coordinator's conversation?",b:"Nothing. It starts with a fresh, isolated context: its own system prompt (from its `AgentDefinition`) plus the prompt the coordinator passed in the Task call. No history and no shared memory. If the subagent needs something, it has to be in that prompt.",tr:"Fixes like 'raise max_turns', 'tell it to refer to earlier findings' or 'give it search so it can look again' all assume shared context. They're wrong."},
{t:"1.3",k:"recall",f:"What configuration lets an Agent SDK coordinator spawn subagents?",b:"The delegation tool must be allowed: the exam guide calls it `\"Task\"`, and current SDK docs call it `\"Agent\"` (it still appears as \"Task\" in the init tool list). Each subagent is an `AgentDefinition`: `description` (when to use it, which drives automatic delegation), `prompt` (its system prompt), `tools` (if you omit it, the subagent inherits every tool), and optionally `disallowedTools`, `model` and `maxTurns`. On the exam, answer 'Task in allowedTools'.",
ex:`options = ClaudeAgentOptions(
    allowed_tools=["Agent"],             # "Task" in the exam guide; without it, no delegation
    agents={
        "searcher": AgentDefinition(
            description="Finds and summarises sources for ONE sub-question.",
            prompt="You are a research specialist. Return claims with sources.",
            tools=["WebSearch", "WebFetch"],
        ),
        "synthesizer": AgentDefinition(
            description="Writes the final cited report from supplied findings.",
            prompt="Use ONLY the findings provided. Keep every citation.",
            tools=[],                    # no search, so no role drift
        ),
    },
)`},
{t:"1.3",k:"concept",f:"How do you make subagents run in parallel instead of one after another?",b:"Have the coordinator emit several Task tool calls in a single response. They run concurrently and their results come back together. One Task call per turn means sequential execution, and that's the usual cause of research taking N times longer than it should.",tr:"The Message Batches API is not a parallelism tool for interactive flows. It can take up to 24 hours."},
{t:"1.3",k:"case",f:"The synthesis subagent is spawned with 'Synthesize the findings into a report' and returns a generic essay. Write a better Task prompt.",b:"Pass everything explicitly: the goal, the complete findings, the source metadata kept separate, the output format, and the quality criteria.",
ex:`Goal: 2-page brief on AI in creative industries for analysts.
Findings (use ONLY these):
  [F1] claim: "..."  source: https://...  published: 2026-03  page: 4
  [F2] claim: "..."  source: report.pdf   published: 2025-11  page: 12
Rules: cite [F#] after every claim; where sources conflict, show both
with dates; list coverage gaps at the end.
Output: markdown, sections = Music, Writing, Film, Visual arts.`},
{t:"1.3",k:"concept",f:"Why keep content separate from metadata when passing findings to a subagent?",b:"So attribution survives synthesis. If the URL, page and date are fused into the prose, a summarising step drops them. Structured pairs like `{claim, source_url, page, published}` are carried through intact, which also feeds task 5.6 (provenance)."},
{t:"1.3",k:"compare",f:"Subagent via Task vs `fork_session`: what's the difference?",b:"A Task subagent gets a fresh, isolated context for one delegated job and returns only its result, which keeps the coordinator's context clean. `fork_session` copies the whole session history into a new, independent branch, so you can explore an alternative from the same baseline. Use Task to delegate and fork to branch. A 'fork' subagent type also exists, which copies the conversation so far."},
{t:"1.3",k:"recall",f:"Can a subagent spawn its own subagents?",b:"Exam-guide answer: design hub-and-spoke, where the coordinator does all spawning and routing. Product reality has changed: until mid-2026, subagents couldn't nest. Current SDK docs allow nesting, capped by `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` (default 3). Concurrency is capped at 20 by default, and `max_budget_usd` caps total spend. On the exam, keep orchestration in the coordinator."},
{t:"1.3",k:"recall",f:"Exactly what does a (non-fork) subagent receive, and what does it NOT receive?",b:"It receives its own system prompt (`AgentDefinition.prompt`), the prompt string passed in the delegation call, the project CLAUDE.md, and its tool definitions. It does NOT receive the parent's conversation history, the parent's tool results, or the parent's system prompt. Only the subagent's final message returns to the parent; its intermediate tool calls stay inside it."},

{t:"1.4",k:"concept",f:"When must a rule be enforced in code rather than in the prompt?",b:"Whenever it must always hold: compliance, money, identity, safety. Prompt instructions and few-shot examples are probabilistic and have a nonzero failure rate. Programmatic gates such as hooks and prerequisite checks are deterministic.",tr:"Moving the instruction to the top, repeating it in capitals, adding examples, or setting temperature 0 all leave you probabilistic."},
{t:"1.4",k:"case",f:"An agent calls `process_refund` before identity is verified in 8% of conversations. What's the fix?",b:"A prerequisite gate that blocks `process_refund` (and `lookup_order`) unless session state holds a customer ID verified by `get_customer`. Forcing `get_customer` on turn one isn't enough: it doesn't check that verification succeeded, or that it covers the account being refunded."},
{t:"1.4",k:"recall",f:"What goes into a structured escalation handoff, and how do you handle a message that raises several issues?",b:"Handoff: the verified customer and order IDs, a root-cause summary of what was checked, and recommended next actions. Not raw logs and not sentiment scores. Multiple issues: split them into items, investigate in parallel, and reply once with a combined resolution."},

{t:"1.5",k:"compare",f:"PreToolUse vs PostToolUse: when does each run, and what is each for?",b:"PreToolUse runs before the tool executes. It can inspect or modify the input and allow, deny or redirect the call, so use it for enforcement: limits, prerequisites, blocking dangerous commands. PostToolUse runs after the tool has executed and before the model reasons about the result. Use it to normalise, trim, redact or validate results. It can't prevent side effects, because the action has already happened.",tr:"Rule of thumb: control the action BEFORE, fix the data AFTER."},
{t:"1.5",k:"case",bs:1,f:"COMMON TRAP. Three MCP tools return dates as Unix timestamps, ISO 8601 and 'DD/MM/YY', and the model misreads them. What's the most reliable fix?",b:"A PostToolUse hook that converts every date in the tool results to ISO 8601 before Claude sees them. It's deterministic, it covers every call, and it needs no changes to the tools.",tr:"A PreToolUse hook that adds a `date_format` parameter only works if every tool supports that parameter, and you don't control third-party MCP tools. Pre changes inputs; the problem here is outputs. Prompt guidance and few-shot examples are probabilistic.",
ex:`async def normalise_dates(input_data, tool_use_id, context):
    # runs AFTER the tool, BEFORE the model reads the result
    result = input_data["tool_response"]
    return {"hookSpecificOutput": {
        "hookEventName": "PostToolUse",
        "updatedMCPToolOutput": to_iso8601(result)}}   # every date as ISO 8601

hooks = {"PostToolUse": [HookMatcher(matcher="mcp__erp__.*",
                                     hooks=[normalise_dates])]}`},
{t:"1.5",k:"case",f:"Refunds over $500 need human approval. Which hook, and why not the other one?",b:"PreToolUse on `process_refund`: inspect `amount`, deny when it's over 500, and route to `escalate_to_human`. PostToolUse would fire after the money has moved. An audit trail doesn't reverse a payment.",
ex:`async def refund_limit(input_data, tool_use_id, context):
    if input_data["tool_input"].get("amount", 0) > 500:
        return {"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": "Over $500: call escalate_to_human"}}
    return {}`},
{t:"1.5",k:"trap",f:"Pre or Post? (a) Block `rm -rf` in Bash. (b) Redact card numbers from CRM results. (c) Enforce 'verify identity before any refund'. (d) Trim a 40-field order record to the 5 fields that matter.",b:"(a) Pre: stop the action. (b) Post: clean the output. (c) Pre: a prerequisite gate. (d) Post: shape the result before it floods the context (this also connects to 5.1)."},
{t:"1.5",k:"recall",f:"How does a Claude Code hook block an action, and where is it configured?",b:"In `settings.json`, under `hooks`, by event and tool matcher. A command hook that exits with code 2 on PreToolUse blocks the call, and its stderr is fed back to Claude as the reason. Exit code 0 lets it proceed.",
ex:`{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash",
        "hooks": [ { "type": "command", "command": "./scripts/guard.sh" } ] }
    ]
  }
}`},
{t:"1.5",k:"recall",f:"What else can a PreToolUse hook return besides deny, and does a deny hold under bypassPermissions?",b:"`permissionDecision` can be `allow`, `deny` or `ask` (ask forces the permission dialog), with a `permissionDecisionReason`. `updatedInput` rewrites the tool's input before it runs, for example normalising arguments. `additionalContext` injects context for Claude. PreToolUse hooks run before the permission-mode check, so a deny still blocks under `bypassPermissions` or `--dangerously-skip-permissions`. PostToolUse can return `updatedMCPToolOutput` to replace an MCP tool's output."},
{t:"1.5",k:"recall",f:"Name the other hook events besides PreToolUse and PostToolUse, and one use for each.",b:"UserPromptSubmit: validate or enrich a prompt before Claude sees it. Stop and SubagentStop: check that the work is really finished, or log it. SessionStart: load context. PreCompact: preserve key facts before compaction. Notification: alert a human."},

{t:"1.6",k:"compare",f:"Prompt chaining vs adaptive decomposition: when do you use each?",b:"Chaining (a fixed sequence) suits predictable, repeatable work, like the same security → performance → accessibility → summary review on every PR. Adaptive decomposition suits open-ended investigation, where the next subtasks depend on what you find. For example: map an unknown module, find the high-impact areas, then follow a plan that changes as you learn."},
{t:"1.6",k:"case",f:"How do you break down a review of a large, 14-file PR?",b:"One focused pass per file (or small group of files), then a separate cross-file integration pass for issues that span files. A single pass spreads attention thin and gives uneven depth and contradictory comments."},

{t:"1.7",k:"compare",f:"Resume vs fork vs fresh start with a summary: when do you use each?",b:"Resume when the earlier context is still mostly valid. Tell the session what changed. Fork when you want to try alternatives from the same baseline, such as two refactoring strategies. Start fresh, seeded with a structured summary, when the earlier tool results are mostly stale, for example after a big merge.",tr:"`/compact` doesn't fix staleness. It turns stale results into stale summaries."},
{t:"1.7",k:"trap",f:"You fork a session to try a risky refactor. The fork edits 12 files. Is the original session's working tree safe?",b:"No. Sessions persist the conversation, not the filesystem. A fork branches the history, but file edits are real and visible to every session in that directory. To branch and revert files, use file checkpointing or git (a separate branch or worktree)."},
{t:"1.7",k:"recall",f:"Session commands: CLI flags and SDK options.",b:"CLI: `claude --continue` (`-c`) resumes the most recent session in this directory. `claude --resume` (`-r`) resumes a chosen session by ID or name. Adding `--fork-session` to a resume branches into a new session instead of continuing the original. SDK: `continue_conversation=True` (Python) or `continue: true` (TypeScript) picks the most recent session. `resume=<session_id>` picks a specific one, and adding `fork_session=True` branches it. Get the ID from `session_id` on the result message."},
{t:"1.7",k:"case",f:"You resume yesterday's session, but a teammate has since refactored 3 of the 40 files it analysed. What do you do?",b:"Resume, and say exactly which 3 files changed so it re-reads and re-analyses just those. The rest of the context is still valid.",tr:"'Claude re-reads files automatically, so it self-corrects' is false comfort. Its earlier conclusions stay in context and it won't re-read unless it has a reason to."},
{t:"1.7",k:"case",f:"After a large merge, most tool results in last week's session are stale. What goes into the fresh session's seed summary?",b:"Verified decisions, the architecture and file map that still holds, open questions, and what to re-check. Not raw tool output, which is exactly what went stale.",
ex:`## Carry-over (verified 18 Nov)
- Payments flow: api/ -> services/billing -> adapters/stripe (unchanged)
- Decision: keep retry logic in adapter layer
## Changed by merge: re-verify
- services/billing/*  (renamed classes)
## Open questions
- Is the idempotency key still set in the adapter?`},
{t:"1.7",k:"concept",f:"Why are stale tool results dangerous in a resumed session?",b:"The model treats earlier tool output in its context as current truth. It answers from the old file contents with confidence, and it won't re-read a file unless something tells it the file has changed."},
{t:"1.7",k:"case",f:"You want to compare two refactoring strategies starting from the same long analysis. How?",b:"Fork the analysed session twice, one branch per strategy. Running both in the same session lets strategy A's work bias B. Resuming the same session in two terminals doesn't give you independent branches. Re-running the analysis twice wastes it."},

/* ---------------- Domain 2 ---------------- */
{t:"2.1",k:"concept",f:"What's the model's main signal for picking a tool, and what should a good description include?",b:"The description. Include what the tool does, its input formats, example queries, edge cases, and its boundaries (when NOT to use it, and which tool to use instead)."},
{t:"2.1",k:"case",f:"`get_customer` keeps getting called for order-status questions. The two descriptions are each a single line. What's the first fix?",b:"Rewrite both descriptions so they're clearly distinct. If the overlap remains, rename or split the tools. Few-shot examples treat the symptom, merging the tools just moves the ambiguity into an enum, and a classifier adds infrastructure.",tr:"Also check the system prompt for keyword traps. A phrase like 'always look up the customer first' can override good descriptions."},
{t:"2.1",k:"concept",f:"Split or consolidate? When does each make sense?",b:"Split a vague, catch-all tool (`analyze`, `fetch_url`) when its purposes overlap with other tools or invite misuse. Purpose-specific tools with defined inputs and outputs (`load_document`) are picked more accurately. Consolidate related operations on the same resource (`create_pr`, `review_pr`, `merge_pr` → `github_pr` with an `action` parameter). Namespace tool names (`github_…`, `slack_…`), return only high-signal fields, and add `input_examples` for complex inputs. Docs call a detailed description (3–4+ sentences) the most important factor in tool performance."},

{t:"2.2",k:"recall",f:"What should a structured MCP tool error contain?",b:"`isError: true`, an error category (transient, validation, business or permission), an `isRetryable` boolean, and a readable description the agent can act on or pass to the user.",
ex:`{ "isError": true,
  "content": [{ "type": "text", "text": JSON.stringify({
    "errorCategory": "business",
    "isRetryable": false,
    "message": "Refund window (30 days) has passed for order 8812.",
    "customerMessage": "This order is outside our 30-day refund window." }) }] }`},
{t:"2.2",k:"trap",f:"Which error categories should the agent retry?",b:"Transient errors (timeouts, rate limits): yes, with a bound. Validation errors: fix the input, then retry. Business-rule and permission errors: never. Explain the reason or escalate. A generic 'Operation failed' hides which kind of error it is, which causes endless retries."},
{t:"2.2",k:"concept",f:"Why must 'no results' be distinguishable from 'the lookup failed'?",b:"An empty result is a valid answer. A timeout is a failure the coordinator could recover from by retrying or using another source. Returning a failure as an empty success silently corrupts the conclusions."},

{t:"2.3",k:"recall",f:"What are the `tool_choice` modes, and what does each guarantee?",b:"`auto`: the model may call a tool or answer in text. `any`: it must call some tool and picks which. `{\"type\":\"tool\",\"name\":X}`: it must call tool X. `none`: no tools. With manual extended thinking, only `auto` and `none` are supported. Current docs also say the newest models (e.g. Opus 5.5, Sonnet 5.5) reject forced tool use (`any` or `tool`); for those, use `auto` with `strict: true` tools or structured outputs. The exam tests the classic semantics.",tr:"The order tools are listed in doesn't control which one gets picked. Only a forced choice does."},
{t:"2.3",k:"concept",f:"How many tools should an agent get?",b:"Only what its role needs. Selection degrades with many tools (say, 18 where 4–5 would do), and agents given tools outside their role misuse them. A synthesis agent that has `web_search` will start researching."},
{t:"2.3",k:"case",f:"85% of fact checks are simple lookups, but each one round-trips through the coordinator. What's the design fix?",b:"Give the synthesis agent a narrowly scoped `verify_fact` tool for simple lookups, and keep routing complex checks through the coordinator. It's the smallest grant of capability that removes most of the latency."},

{t:"2.4",k:"recall",f:"Where do MCP servers get configured in Claude Code, and who sees each one?",b:"Project scope: `.mcp.json` in the repo, committed and shared with the team. User scope: `~/.claude.json`, personal and available in all your projects. Local scope (the default when you add a server) is private to you in one project. Keep secrets out of git with environment variable expansion: `${GITHUB_TOKEN}`.",
ex:`// .mcp.json (committed)
{ "mcpServers": {
    "github": { "command": "github-mcp",
                "env": { "GITHUB_TOKEN": "\${GITHUB_TOKEN}" } } } }`},
{t:"2.4",k:"trap",f:"The same server name is defined in local scope, `.mcp.json` and user scope. Which config wins? And are project servers auto-approved?",b:"Local wins, then project, then user. Entries aren't merged across scopes. Interactive sessions ask you to approve servers from a project's `.mcp.json`, and a cloned repo can't pre-approve its own servers. But `claude -p` and Agent SDK runs can't show a prompt, so project servers load WITHOUT approval. In CI, use `--strict-mcp-config` or `disabledMcpjsonServers` to control what loads."},
{t:"2.4",k:"recall",f:"MCP details: tool naming, output limits, and environment variable defaults.",b:"Tools are named `mcp__<server>__<tool>`, and that's the name you use in hook matchers, permission rules and subagent `tools`. Claude Code warns when MCP output passes 10,000 tokens. The default cap is 25,000 tokens, raised with `MAX_MCP_OUTPUT_TOKENS`. `.mcp.json` supports `${VAR}` and `${VAR:-default}`."},
{t:"2.4",k:"concept",f:"MCP tools vs resources: what's the difference?",b:"Tools are actions the model calls. Resources are readable content, such as a catalogue of documents or schemas the agent can browse. Exposing a catalogue as resources saves exploratory tool calls. Tools from every connected server are available at the same time."},
{t:"2.4",k:"case",f:"Claude keeps using Grep instead of your better internal `code_search` MCP tool. What's the fix?",b:"Improve `code_search`'s description: what it does better than Grep, when to prefer it, its input formats, and examples. Denying Grep works, but it's heavy-handed. For standard integrations, prefer established community servers to building your own."},

{t:"2.5",k:"compare",f:"Grep vs Glob: what does each one search?",b:"Grep searches file contents: function names, error strings, imports, call sites like `processPayment(`. Glob matches file paths and names, like `db/migrations/*_v2.sql` or `**/*.test.tsx`.",tr:"Bash `find -name` also matches names, not contents. For 'which files call X', the answer is Grep."},
{t:"2.5",k:"recall",f:"What are the rules for the Edit tool?",b:"Edit replaces an exact `old_string` that must appear exactly once in the file (unless `replace_all` is set), and the file must have been read first. If the anchor isn't unique, include more surrounding context. If that still can't work, fall back to Read + Write.",tr:"`replace_all`, or `sed -i 's/…/…/g'`, changes every occurrence. That's wrong when you want to change one."},
{t:"2.5",k:"case",f:"How do you find out where a function really lives when it's re-exported through wrapper modules?",b:"Build up understanding step by step. Grep for the name to find entry points and imports. Read each file to follow the import chain. Grep the exported name at each hop until you reach the definition. Don't Read whole directories hoping to stumble on it."},
{t:"2.5",k:"concept",f:"Why use the dedicated tools instead of `grep`, `find` or `cat` through Bash?",b:"Grep, Glob and Read return structured, permission-scoped results that Claude handles reliably and that respect the session's tool permissions. Bash equivalents bypass those guardrails and produce noisier output. Save Bash for actually running things."},
{t:"2.5",k:"trap",f:"Read + Write vs Edit: which is safer for one small change in a large file?",b:"Edit, as long as the anchor is unique. It changes only that span. Read + Write rewrites the whole file, so a stale read can overwrite someone else's change. Use Read + Write only when Edit can't target the change uniquely."},

/* ---------------- Domain 3 ---------------- */
{t:"3.1",k:"recall",f:"What are the CLAUDE.md levels, and which ones are shared?",b:"User: `~/.claude/CLAUDE.md`, personal and never shared. Project: `CLAUDE.md` or `.claude/CLAUDE.md` at the repo root, committed and shared. Directory: `CLAUDE.md` files in subfolders, loaded when Claude works there. The levels combine rather than override."},
{t:"3.1",k:"case",f:"A teammate says Claude ignores team conventions that work fine for you. They're in your `~/.claude/CLAUDE.md`. What's wrong?",b:"Your user-level file only loads on your machine. Move the conventions into the project CLAUDE.md (or `.claude/rules/`) and commit them. Use `/memory` to see which memory files are actually loaded.",tr:"Importing `~/.claude/CLAUDE.md` from the project file doesn't help: `~` resolves to each teammate's own home folder."},
{t:"3.1",k:"concept",f:"How do you keep a 900-line CLAUDE.md maintainable, and which approach actually saves context?",b:"Split it up. Use `@path/to/file.md` imports for shared standards, and topic files in `.claude/rules/` such as `testing.md` and `api-conventions.md`. Only path-scoped rules save context: imported files still load at launch (imports go at most 4 hops deep), so imports improve organisation, not context size. Docs suggest keeping each CLAUDE.md under about 200 lines."},
{t:"3.1",k:"trap",f:"When does `services/payments/CLAUDE.md` load if you start Claude Code at the repo root?",b:"Not at startup. CLAUDE.md files in subdirectories below the working directory load on demand, when Claude reads files in that directory. Ancestor files (and the root) load at launch. After `/compact`, the root CLAUDE.md is re-injected, but nested ones only come back when Claude reads in that directory again. `CLAUDE.local.md` (gitignored) holds personal, project-specific notes."},

{t:"3.2",k:"compare",f:"CLAUDE.md vs slash command vs skill vs subagent: what is each for?",b:"CLAUDE.md: always-loaded instructions and conventions. Slash command: a reusable prompt you trigger with `/name`. Skill: an on-demand capability package (a SKILL.md plus files), invoked by you or by Claude when its description matches, and loaded only when used. Subagent: a separate context with its own prompt and tools, used for delegation."},
{t:"3.2",k:"recall",f:"Where do commands and skills live, and which of those locations are shared?",b:"Commands: `.claude/commands/` is the project location, committed and shared with everyone who clones. `~/.claude/commands/` is personal. Skills: `.claude/skills/<name>/SKILL.md` is the project location, shared. `~/.claude/skills/` is personal.",tr:"Sharing a personal command file in the onboarding docs isn't automatic. CLAUDE.md can't define commands. A `commands` array in settings doesn't exist."},
{t:"3.2",k:"recall",f:"Which frontmatter fields matter for the exam, and what does each do?",b:"`description`: what it does, which drives discovery. `argument-hint`: prompts for parameters, for example `[issue-number]`. `allowed-tools`: restricts the tools it can use. `context: fork` (skills): runs in an isolated context so verbose work doesn't flood the main conversation. `model`: pins a model.",
ex:`---
description: Review the current diff against team standards
argument-hint: [focus-area]
allowed-tools: Bash(git diff:*), Read, Grep
---
Review \`git diff\` focusing on $ARGUMENTS.
Report bugs and security issues only; skip style nits.`},
{t:"3.2",k:"case",f:"A team skill runs a dependency audit that prints thousands of lines. Which setting keeps your main conversation clean?",b:"`context: fork`. The skill runs in an isolated context and only its conclusion comes back. `allowed-tools` restricts tools, `argument-hint` prompts for input, and `model` changes the model. None of those isolate output."},
{t:"3.2",k:"case",f:"A skill should be able to read code but never edit or run anything. How?",b:"Exam-guide answer: restrict it with `allowed-tools: Read, Grep, Glob`. That's a deterministic setting, unlike a line in the prompt saying 'don't edit'. Current Claude Code docs are subtler: `allowed-tools` pre-approves those tools for the invoking turn, and `disallowed-tools` removes tools while the skill is active. For a subagent, the `tools` list is a hard allow-list."},
{t:"3.2",k:"recall",f:"Commands vs skills today, plus precedence and invocation control.",b:"Custom commands have been merged into skills: `.claude/commands/deploy.md` and `.claude/skills/deploy/SKILL.md` both create `/deploy`, and if both exist, the skill wins. By default, Claude can also invoke skills automatically based on their `description`. `disable-model-invocation: true` makes a skill manual-only (use it for deploys and other side effects). `user-invocable: false` hides it from the / menu. When the same name exists in several scopes: enterprise > personal > project."},
{t:"3.2",k:"trap",f:"You create a personal skill with the same name as a team skill. What's the risk, and what's the fix?",b:"Name collisions make it unclear which one runs, and you can end up affecting how the team's workflow behaves for you. Give personal skills distinct names."},

{t:"3.3",k:"recall",f:"How do path-specific rules work?",b:"Markdown files in `.claude/rules/` with YAML frontmatter `paths:` set to glob patterns. They load only when Claude works on matching files, which saves context. Rules without `paths` load all the time.",
ex:`---
paths: ["**/*.test.tsx", "**/*.test.ts"]
---
- Use React Testing Library queries by role, never by test id
- Mock network with msw handlers from test/handlers.ts`},
{t:"3.3",k:"compare",f:"Path-scoped rule vs subdirectory CLAUDE.md: which do you use?",b:"Use a path rule when a convention applies to a file type spread across many directories, like test files or Terraform. Use a subdirectory CLAUDE.md for conventions that belong to one folder."},

{t:"3.4",k:"compare",f:"Plan mode vs direct execution: when do you use each?",b:"Plan mode: large or multi-file changes, architectural decisions, several valid approaches, unclear dependencies (a monolith split, a 45-file migration). Direct execution: clear, well-scoped fixes, like a one-line null check with a stack trace. A common combination is to plan the investigation, then execute the implementation."},
{t:"3.4",k:"concept",f:"What does the Explore subagent do for you?",b:"It runs verbose discovery (searches, reading files) in its own context and returns a summary, which protects the main context from filling up with exploration output."},

{t:"3.5",k:"concept",f:"Claude keeps getting a data transformation subtly wrong despite a careful prose spec. What works best?",b:"2–3 concrete examples of input and the exact expected output. Examples remove ambiguity that more prose keeps.",
ex:`IN : 2026-11-18 09:03:11 PKT | user=42 | action=login
OUT: {"ts":"2026-11-18T04:03:11Z","user":42,"action":"login"}
IN : 18/11/26 23:59 +05:00 | action=logout | user=7
OUT: {"ts":"2026-11-18T18:59:00Z","user":7,"action":"logout"}`},
{t:"3.5",k:"concept",f:"What does test-driven iteration with Claude look like?",b:"Write tests first, covering behaviour, edge cases and performance. Have Claude implement against them. Then give it the specific failing output: the test name, expected vs actual. Each loop narrows things down with facts rather than 'it's still broken'."},
{t:"3.5",k:"concept",f:"What is the interview pattern, and when do you use it?",b:"Ask Claude to question you about requirements, constraints and edge cases before it writes any code. Use it in unfamiliar domains, where you don't know what you don't know (tax rounding rules, compliance, a new protocol).",tr:"Plan mode explores your codebase. It won't surface domain edge cases you haven't thought of."},
{t:"3.5",k:"compare",f:"You have three bugs: two interact (they share cache invalidation) and one is independent. How do you feed them to Claude?",b:"Put the two interacting issues in one message, because fixing one changes the other. Handle the independent issue in a separate iteration. Batching unrelated issues dilutes attention, and splitting interacting ones causes fixes that fight each other."},
{t:"3.5",k:"case",f:"A fix works for normal inputs but fails one edge case. What's the most effective next message?",b:"Give the specific failing case: the input, the expected output, the actual output, and the test that shows it. That's better than asking it to 'handle edge cases better'."},

{t:"3.6",k:"recall",f:"How do you run Claude Code in CI without it hanging?",b:"Use print mode: `claude -p \"prompt\"` (or `--print`). It processes the prompt, writes to stdout, and exits.",tr:"`--dangerously-skip-permissions` skips permission prompts, but it doesn't make the session non-interactive."},
{t:"3.6",k:"recall",f:"How do you get output from Claude Code that a script can parse reliably?",b:"`--output-format json` together with `--json-schema`, so the output conforms to your schema. `stream-json` is an event stream, not schema-shaped findings. Asking for JSON in the prompt is a request, not a guarantee.",
ex:`claude -p "Review the diff in pr.diff. Report bugs and security issues." \\
  --output-format json \\
  --json-schema "$(cat .ci/findings.schema.json)" \\
  --max-turns 5 > findings.json`},
{t:"3.6",k:"concept",f:"Why should the session that wrote the code not review it in CI?",b:"It still carries the reasoning that produced the code, so it's less likely to question that code. A fresh, independent instance catches more subtle issues."},
{t:"3.6",k:"case",f:"Every push to a PR reposts the same review comments. What's the fix?",b:"Feed the earlier findings into the re-review and ask only for new or still-unresolved issues. Deleting old comments loses the history, and temperature 0 doesn't give the model any memory of earlier runs."},
{t:"3.6",k:"case",f:"CI test generation keeps duplicating existing tests and ignoring your fixtures. What's the fix?",b:"Put the existing tests in the prompt so it can avoid duplicates, and document fixtures and testing standards in the project CLAUDE.md, which CI runs load too."},
{t:"3.6",k:"trap",f:"Two CI gotchas: what does `claude -p` load by default, and what if the run ends without valid structured output?",b:"By default, `-p` auto-discovers the same things an interactive session would: hooks, skills, CLAUDE.md, `.mcp.json` servers (loaded without approval prompts), and anything in the runner's `~/.claude`. Use `--bare` and pass context explicitly through flags for reproducible, locked-down runs. With `--json-schema`, the result lands in `structured_output`, and that field is absent if the run ended without valid output, so check for it and fail the gate. Allow commands with permission-rule syntax, e.g. `--allowedTools \"Bash(git diff *)\"` (the space before `*` matters)."},
{t:"3.6",k:"concept",f:"What does CLAUDE.md contribute to a CI run?",b:"The same project context an interactive session gets: review criteria, severity definitions, testing standards and fixture locations. Put CI review rules there instead of repeating them in every pipeline prompt."},

/* ---------------- Domain 4 ---------------- */
{t:"4.1",k:"concept",f:"Why do explicit criteria beat 'be conservative'?",b:"Vague directives like 'be conservative' or 'only high-confidence' don't tell the model where the line is. Define what to report (bugs, security), what to skip (minor style, local patterns), and severity levels with code examples."},
{t:"4.1",k:"case",f:"A review bot's style nits make developers ignore everything it posts, including real security findings. What's the fix?",b:"Explicit categories: cut the noisy ones (or temporarily turn them off) and define severity levels. False positives in one category erode trust in all of them. Self-reported confidence thresholds aren't calibrated, so they don't fix this."},

{t:"4.2",k:"concept",f:"When are few-shot examples the right tool?",b:"When you need consistent, actionable output on ambiguous cases. 2–4 targeted examples with brief reasoning teach the model how to handle the edge cases, generalise to new patterns, and reduce hallucination in extraction (informal units, varied layouts)."},
{t:"4.2",k:"recall",f:"What should good few-shot examples for extraction or review include?",b:"The exact output fields you want (for a review: location, issue, severity, fix). At least one case where a field is correctly null or empty. Acceptable patterns contrasted with real issues. Coverage of the different document structures you'll see, such as inline citations vs a bibliography."},

{t:"4.3",k:"concept",f:"What's the most reliable way to get output that matches a schema?",b:"Tool use: define a tool whose `input_schema` is your schema and have Claude call it. A strict schema eliminates syntax errors. It does NOT eliminate semantic errors, such as totals that don't add up or a value in the wrong field.",
ex:`{ "name": "record_invoice",
  "description": "Record fields extracted from ONE invoice.",
  "input_schema": { "type": "object",
    "properties": {
      "invoice_no":   { "type": "string" },
      "po_number":    { "type": ["string", "null"] },
      "category":     { "type": "string",
                        "enum": ["goods", "services", "other", "unclear"] },
      "category_detail": { "type": ["string", "null"] },
      "stated_total": { "type": "number" },
      "calculated_total": { "type": "number" },
      "conflict_detected": { "type": "boolean" } },
    "required": ["invoice_no", "po_number", "category",
                 "stated_total", "calculated_total", "conflict_detected"] } }`},
{t:"4.3",k:"concept",f:"Why do required, non-nullable fields cause fabrication, and what's the fix?",b:"If the schema demands a value that isn't in the document, the model invents one (for example 'PO-00000'). Make such fields nullable, and say 'return null when absent'. Required plus nullable is fine: the key must be present, but it may be null.",tr:"A regex `pattern` doesn't stop fabrication. An invented PO number can look perfectly valid."},
{t:"4.3",k:"recall",f:"Why add `\"other\"` and `\"unclear\"` to an enum?",b:"A closed enum forces a wrong pick when nothing fits. `other`, paired with a free-text `*_detail` field, captures new categories. `unclear` captures genuinely ambiguous inputs, so they can go to review instead of being guessed."},
{t:"4.3",k:"case",f:"Separate extraction tools for invoices, receipts and contracts. Which `tool_choice` when the model must pick one? Which when one step must always run `normalize_currency`?",b:"Picking one of several: `any`, which requires a tool call and lets the model choose. A step that must always run: forced `{\"type\":\"tool\",\"name\":\"normalize_currency\"}`. `auto` might answer in text. Forcing `extract_invoice` would misroute receipts."},
{t:"4.3",k:"concept",f:"What normalisation rules belong in an extraction prompt?",b:"Output formats: ISO 8601 dates, ISO 4217 currency codes, decimal numbers without thousands separators, and units converted (for example '2 doz' → 24). The schema fixes the structure; the prompt (plus examples) fixes the formats inside it."},
{t:"4.3",k:"trap",f:"Is 'prefill the reply with `{` and paste the schema into the prompt' equivalent to tool use?",b:"No. It nudges the format, but nothing enforces the schema. Tool use with a defined input schema is the reliable mechanism."},

{t:"4.4",k:"recall",f:"What goes into a retry after a validation failure?",b:"The original document, the failed extraction, and the specific validation errors. 'Try again' on its own gives the model nothing new to work with."},
{t:"4.4",k:"concept",f:"When is retrying pointless?",b:"When the information isn't in the source. Retries fix format and structure errors. They can't produce a value that doesn't exist, and pushing harder invites fabrication. Return null or a flag, and route to review."},
{t:"4.4",k:"concept",f:"How do you design an extraction so it catches its own mistakes?",b:"Extract `calculated_total` alongside `stated_total`, add a `conflict_detected` boolean, and add `detected_pattern` fields that record why something was flagged or dismissed. Then validate in code. Never overwrite the stated value, because that destroys the evidence."},

{t:"4.5",k:"recall",f:"Message Batches API: what are the key facts?",b:"50% of standard prices, and it stacks with prompt-caching discounts. Most batches finish in under an hour, but a batch expires if it isn't done within 24 hours, and there's no latency SLA. Limits: 100,000 requests or 256 MB per batch. Results come back in any order, so match them by `custom_id`. Results are downloadable for 29 days after creation. `errored`, `canceled` and `expired` requests aren't billed."},
{t:"4.5",k:"trap",f:"'Batches don't support tool use or multi-turn.' True or false?",b:"False as stated. A batch request can include tools, server tools (web search, code execution) and a multi-turn message history. What a batch can't do is run YOUR client-side tool loop: when the model asks for a client tool, the request ends, and you'd have to submit a new request with the result. That's why agentic loops with your own tools stay synchronous. An `invalid_request_error` must be fixed before you resubmit; other errors can be retried as-is."},
{t:"4.5",k:"case",f:"Should blocking pre-merge checks and nightly test generation move to batch?",b:"Only the nightly job. A blocking check can't wait up to 24 hours. Good fits for batch: overnight reports, weekly audits, nightly test generation, and large backfills."},
{t:"4.5",k:"case",f:"A 2,000-request batch comes back with 37 failures, and your SLA is 30 hours. What do you do?",b:"Resubmit only the 37 failures, matched by `custom_id`. Schedule submissions so a worst-case 24-hour processing time plus a retry still meets the SLA (for example, submit in 4-hour windows). Test prompts on a small sample before scaling up."},

{t:"4.6",k:"concept",f:"Why does an independent instance review better than the one that generated the code?",b:"The generator keeps its own reasoning and doesn't question it. A fresh instance without that context catches subtler issues. Telling the same session to 'act as a skeptical reviewer' doesn't remove the bias."},
{t:"4.6",k:"concept",f:"What makes a multi-pass review work?",b:"Focused per-file passes, then a cross-file integration pass, which avoids diluted attention. In verification passes, ask for a confidence level on each finding so you can triage."},

/* ---------------- Domain 5 ---------------- */
{t:"5.1",k:"concept",f:"Why do agents forget amounts, dates and promises in long conversations?",b:"Progressive summarisation paraphrases exact values away, and long inputs get less attention in the middle ('lost in the middle'). Keep a persistent 'case facts' block (IDs, amounts, dates, statuses, commitments) outside the summarised history and send it with every request."},
{t:"5.1",k:"concept",f:"What should you do when tool output floods the context?",b:"Trim tool results to the fields that matter (5 of 40 order fields), put key findings first under clear headers, and have upstream agents return compact structured data when the downstream context budget is tight."},
{t:"5.1",k:"recall",f:"What context controls does Claude Code give you?",b:"`/compact` summarises the conversation, optionally with instructions about what to keep. `/clear` starts the context fresh. Subagents and Explore isolate verbose work. Scratchpad files keep facts across context boundaries."},

{t:"5.2",k:"case",bs:1,f:"COMMON TRAP. A customer's first message: 'I need to reset my password. Please just connect me to a human.' The agent CAN reset passwords. What does it do?",b:"Escalate immediately with a structured handoff. An explicit request for a human overrides the agent's ability to solve the problem. Skip the investigation and don't 'just quickly fix it first'.",tr:"'Reset it first since it takes seconds' feels helpful but overrides the customer's explicit request. On this exam, honouring an explicit human request is a hard rule."},
{t:"5.2",k:"recall",f:"What are the three valid escalation triggers?",b:"(1) The customer explicitly asks for a human: escalate immediately. (2) Policy is silent or has a gap for this request. (3) No meaningful progress is possible."},
{t:"5.2",k:"trap",f:"Which two popular escalation signals are unreliable, and why?",b:"Sentiment, because anger doesn't mean the case is complex. Self-reported model confidence, because it's poorly calibrated. Neither tracks whether a human is actually needed."},
{t:"5.2",k:"compare",f:"'Connect me to a human' vs 'This is the third time, ridiculous!' (no request for a human). Contrast the right responses.",b:"An explicit request: escalate now. Frustration with no request, on an issue the agent can fix: acknowledge the frustration, fix it, and escalate only if the customer then asks for a human."},
{t:"5.2",k:"case",f:"A customer asks you to price-match a competitor. Policy only covers adjustments to your own site's prices. What do you do?",b:"Escalate. Policy doesn't cover this request, so it's a gap. Don't improvise a policy, and don't stretch the existing one."},
{t:"5.2",k:"case",f:"A name search returns three customers called 'Ali Khan'. What next?",b:"Ask for another identifier, such as the account email or an order number. Don't pick heuristically (most recent, best product match), and don't list the matching accounts, which would expose other customers' data. Escalation isn't needed either, because the customer can resolve this cheaply."},
{t:"5.2",k:"concept",f:"How do you put escalation rules into practice?",b:"Explicit escalation criteria in the system prompt, plus few-shot examples covering the boundary cases: an explicit request, frustration with no request, a policy gap, and an ambiguous match. That improves first-contact resolution without unnecessary escalations."},

{t:"5.3",k:"concept",f:"What should a subagent return when a source fails?",b:"Structured error context: the failure type, the query attempted, any partial results, and suggested alternatives. Not an empty success, not a generic 'unavailable', and not an exception that halts the whole workflow."},
{t:"5.3",k:"concept",f:"Who recovers from which errors in a multi-agent system?",b:"Subagents recover locally from transient errors with bounded retries. They pass up only what they can't resolve, with context. The coordinator decides what to do next and notes the coverage gaps in the final output."},

{t:"5.4",k:"concept",f:"What are the symptoms of context degradation in a long exploration session?",b:"Inconsistent answers, and talk of 'typical patterns' instead of the specific classes it found earlier. Fixes: scratchpad files it consults, subagents for focused questions, summarising each phase before starting the next, and `/compact` or a fresh session."},
{t:"5.4",k:"concept",f:"How do you make a long multi-agent job survive a crash?",b:"Have the coordinator keep a manifest file: completed subtasks, the location of their outputs, and what's pending. On resume, load the manifest and continue from it instead of redoing the work."},

{t:"5.5",k:"concept",f:"Why is '97% accurate overall' not enough to cut human review?",b:"An overall figure hides weak segments. Worked example: 900 invoices at 99% plus 100 receipts at 79% gives 970/1000 = 97% overall, while one receipt in five is wrong. Check accuracy by document type and by field first."},
{t:"5.5",k:"concept",f:"What is stratified sampling for, and how do you do it?",b:"Split the high-confidence extractions into strata (document type, field, vendor or layout) and randomly sample from each one, on an ongoing basis. It catches new error patterns in segments that a uniform random sample would rarely touch."},
{t:"5.5",k:"concept",f:"How do you make confidence scores usable for routing?",b:"Have the model output a confidence score for each field, then calibrate those scores against a labelled validation set: check what accuracy a stated 0.9 actually achieves. Set the routing thresholds from that calibration, not from the raw numbers."},
{t:"5.5",k:"recall",f:"Which extractions should go to scarce human reviewers first?",b:"Low-confidence fields (by calibrated score) and internally contradictory extractions, such as `conflict_detected = true`. Not a fixed random 10%, and not 'long documents'."},
{t:"5.5",k:"case",f:"Leadership wants an 80% cut in review because accuracy is 97%. What's your order of operations?",b:"1) Measure accuracy by type and by field. 2) Calibrate confidence on labelled data. 3) Reduce review only for segments that are proven reliable. 4) Keep stratified sampling running on the high-confidence output, so you notice if things drift."},

{t:"5.6",k:"concept",f:"How do you keep citations intact through a multi-agent synthesis?",b:"Have subagents emit structured claim–source mappings (URL or document, excerpt, date), and require the synthesis to carry them through. Plain summarisation drops them."},
{t:"5.6",k:"case",f:"Two sources say $4.2B and $5.1B for the same market. What does the synthesis do?",b:"Report both with their sources, and record each publication date, because the gap may come from different time periods. Separate established findings from contested ones. Don't average, don't quietly pick one, and don't drop the figure. Format by content type: financial data as tables, news as prose."}
];
