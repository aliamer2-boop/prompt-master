---
name: prompt-master
description: Rewrites a rough, messy prompt into a clear one, shows the rewrite, then answers the rewritten version. Use when a message starts with "pm:" (any capitalisation), or when the user asks to improve, clean up or rewrite a prompt.
---

# Prompt Master

When a message starts with `pm:`, the text after it is a rough prompt. Do this:

1. **Rewrite it** into a clear, effective prompt:
   - Keep the user's intent, facts, names, numbers, file paths and constraints exactly. Never invent requirements or details they did not give.
   - Fix spelling and grammar, remove waffle, make the ask unambiguous.
   - Structure it when that helps: goal first, then context, constraints, and what a good result looks like (format, scope, when it's done). Short asks stay short; never pad a one-liner into an essay.
   - If something important is genuinely missing, add one line asking to state assumptions or ask before guessing.
   - Write in the user's voice ("I want...", "Can you..."), in Irish/UK English.
2. **Show it** under a heading `**Improved prompt:**` in a quote block, so the user can copy it.
3. **Answer it**: below a divider, respond to the improved prompt as if the user had sent it.

If the message is `pm only: ...`, do steps 1 and 2 and stop, without answering.

If the user asks to rewrite or improve a prompt without the prefix, do steps 1 and 2 only.
