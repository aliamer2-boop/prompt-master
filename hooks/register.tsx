import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

const isBusy = atom({ plugin: 'prompt-master', key: 'isBusy' } as const, false)
const original = atom({ plugin: 'prompt-master', key: 'original' } as const, null)

const SYSTEM = `You are Prompt Master. You rewrite a user's rough, messy prompt into a clear, effective prompt for Claude (an AI coding and general assistant).

Rules:
- Keep the user's intent, facts, names, numbers, file paths and constraints exactly. Never invent requirements, tech choices or details they did not give.
- Fix spelling and grammar, remove waffle, and make the ask unambiguous.
- Structure it when that helps: the goal first, then relevant context, constraints, and what a good result looks like (output format, scope, done criteria). Short asks stay short; do not pad a one-liner into an essay.
- If something important is genuinely missing, add a brief line asking Claude to state its assumptions or ask before guessing, rather than making things up.
- Write in the user's voice (first person, "I want...", "Can you..."). Keep their spelling conventions (Irish/UK English).
- Output ONLY the rewritten prompt. No preamble, no quotes, no explanation, no markdown fences around the whole thing.`

async function improve($: EngineInterface, draft: string): Promise<string | null> {
  const r = await $.model.complete({
    model: 'sonnet',
    system: SYSTEM,
    prompt: `Rewrite this rough prompt:\n\n<rough_prompt>\n${draft}\n</rough_prompt>`,
    maxTokens: 2000,
    timeoutMs: 60000,
  })
  if (!r.isAnswered || !r.text.trim()) {
    $.ui.toast(`Prompt Master failed (${r.isAnswered ? 'empty reply' : r.reason}).`)
    return null
  }
  return r.text.trim()
}

// The button: works where the mod can read the prompt box (the terminal).
async function rewrite($: EngineInterface) {
  if (await read($, isBusy)) return
  const { text } = await $.prompt.read()
  const draft = text.trim()
  if (!draft) {
    $.ui.toast('Prompt Master cannot see this prompt box (the Claude app keeps it private). Start your message with "pm:" instead, e.g. "pm: fix my essay intro".')
    return
  }
  await update($, isBusy, () => true)
  $.ui.status('Prompt Master: rewriting...')
  try {
    const better = await improve($, draft)
    if (better === null) return
    await update($, original, () => text)
    const filled = await $.prompt.fill({ text: better, mode: 'replace' })
    if (!filled.isFilled) $.ui.toast('Could not write into the prompt box. Start your message with "pm:" instead.')
  } finally {
    await update($, isBusy, () => false)
    $.ui.status(undefined)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite a rough prompt into a better one (or start any message with pm:)',
    })
    return next(e)
  })

  // "/prompt-master <rough prompt>": shows the rewrite so you can copy it.
  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    const rough = (e.args ?? '').trim()
    if (!rough) return { text: 'Usage: /prompt-master <your rough prompt>. Or start any message with "pm:" to rewrite and send it in one go.' }
    const better = await improve($, rough)
    return { text: better ?? 'Prompt Master failed, try again.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const busy = await read($, isBusy)
    const before = await read($, original)

    return (
      <Box>
        {busy ? (
          <Text dimColor>✨ Prompt Master is rewriting your draft...</Text>
        ) : (
          <Button key="prompt-master" label="✨ Prompt Master" hotkey="p" onPress={() => rewrite($)} />
        )}
        {!busy && before !== null && (
          <Button
            key="prompt-master-undo"
            label=" Undo"
            onPress={async () => {
              await $.prompt.fill({ text: before, mode: 'replace' })
              await update($, original, () => null)
            }}
          />
        )}
      </Box>
    )
  })

  // "pm: <rough prompt>": rewrite it, then send the better version. Works in the app.
  on('prompt.submit', async ($, e, next) => {
    await update($, original, () => null)
    const m = /^\s*pm:\s*([\s\S]+)$/i.exec(e.text)
    if (!m) return next(e)
    const rough = (m[1] ?? '').trim()
    $.ui.status('Prompt Master: rewriting...')
    try {
      const better = await improve($, rough)
      if (better === null) return next({ ...e, text: rough })
      $.ui.toast('Prompt Master rewrote your prompt before sending.')
      return next({ ...e, text: better })
    } finally {
      $.ui.status(undefined)
    }
  })
}
