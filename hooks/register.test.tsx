import { expect, test } from 'claude-code/testing'

for (const surface of ['terminal', 'desktop'] as const) {
  test(`${surface}: button rewrites the draft, undo puts it back`, async ($, on) => {
    let box = 'fix the login thing its broken on mobile'
    on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
    on('ui.status', () => ({ value: undefined }) as never)
    on('prompt.fill', (_, e) => {
      box = e.text
      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('model.complete', (_, e) => {
      expect(e.prompt).toContain('fix the login thing')
      return { value: { isAnswered: true, text: '  I want you to fix the login bug on mobile.  ', model: 'm', usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } } as never
    })

    const ui = await $.ui.mount({ plugin: 'prompt-master', surface, component: 'AbovePrompt', props: {} as never })
    await ui.press({ key: 'prompt-master' })
    expect(box).toBe('I want you to fix the login bug on mobile.')
    await ui.press({ key: 'prompt-master-undo' })
    expect(box).toBe('fix the login thing its broken on mobile')
    await ui.unmount()
  })
}

test('empty draft does not call the model', async ($, on) => {
  let called = false
  on('prompt.read', () => ({ value: { text: '   ', cursor: 0 } }))
  on('model.complete', () => { called = true; return { isAnswered: false, reason: 'empty-reply' } as never })
  const ui = await $.ui.mount({ plugin: 'prompt-master', surface: 'terminal', component: 'AbovePrompt', props: {} as never })
  await ui.press({ key: 'prompt-master' })
  expect(called).toBe(false)
  await ui.unmount()
})

test('"pm:" rewrites the prompt before it is sent', async ($, on) => {
  on('ui.status', () => ({ value: undefined }) as never)
  on('ui.toast', () => ({ value: undefined }) as never)
  on('model.complete', (_, e) => {
    expect(e.prompt).toContain('make essay better')
    return { value: { isAnswered: true, text: 'Improve my essay.', model: 'm', usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } } as never
  })
  let sent = ''
  on('prompt.submit', (_, e) => { sent = e.text; return { text: e.text } as never })
  await $.prompt.submit({ text: 'pm: make essay better' } as never)
  expect(sent).toBe('Improve my essay.')
})
