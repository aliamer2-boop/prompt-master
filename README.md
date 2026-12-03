# Prompt Master

Rewrites your rough prompt into a clearer one before Claude sees it. It keeps your intent, names and constraints, fixes spelling, cuts waffle and states the goal, context and what a good result looks like.

## Three ways to use it

| Where | How |
| --- | --- |
| Claude app (desktop, mobile, web) | Start your message with `pm:`, e.g. `pm: make my essay intro better`. It's rewritten, then sent. |
| Any Claude Code session | `/prompt-master <rough prompt>` shows you the rewrite to copy. |
| Claude Code in a terminal | Type a draft, click **✨ Prompt Master** above the prompt box. **Undo** puts your original back. |

The button can't read the prompt box in the Claude app (the app keeps it private from mods), so use `pm:` there.

Each rewrite is one small Sonnet call billed to your Claude account.

## Install (Claude Code)

```
/plugin install prompt-master --marketplace aliamer2-boop/prompt-master
```

Answer `y` to add the marketplace, then pick the **user** scope.

## Normal claude.ai chats

Mods don't run in normal chats. Use the skill in `claude-ai-skill/` instead: download `prompt-master-skill.zip` and upload it at claude.ai under Settings, Capabilities, Skills. Then start a message with `pm:`.
