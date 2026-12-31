// Only the writer's current draft lives in this dialog. There is no public feed.
window.mountNote = function (dialog) {
  const preview = document.documentElement.hasAttribute('data-preview') || location.protocol === 'file:'
  const paper = document.createElement('article')
  paper.className = 'letter-paper'
  paper.innerHTML = `
    <div class="letter-inner">
      <svg class="letter-postmark" viewBox="0 0 170 114" aria-hidden="true">
        <defs>
          <path id="letter-top" d="M76 57a37 37 0 0 1 74 0"/>
          <path id="letter-bottom" d="M69 57a44 44 0 0 0 88 0"/>
        </defs>
        <g fill="none" stroke="currentColor" stroke-width="1.4">
          <circle cx="113" cy="57" r="52"/><circle cx="113" cy="57" r="49" stroke-width=".7"/>
          <circle cx="113" cy="57" r="32"/>
          <path d="M93 53l41-12-16 33-9-12-7 6 1-11z M103 57l31-16-25 21m-6-5-1 11"/>
          <path d="M1 43C23 32 39 57 63 45M1 52C23 41 39 66 62 54M1 61C23 50 39 75 63 63M1 70C23 59 39 84 66 72"/>
        </g>
        <g fill="currentColor" text-anchor="middle" font-size="10.5" letter-spacing="2.4">
          <text><textPath href="#letter-top" startOffset="50%">HAEJUN JUNG</textPath></text>
          <text><textPath href="#letter-bottom" startOffset="50%">BOSTON</textPath></text>
          <circle cx="73" cy="60" r="1.7"/><circle cx="153" cy="60" r="1.7"/>
        </g>
      </svg>
      <h2>Dear Haejun,</h2>
      <form method="post" autocomplete="off">
        <textarea name="message" aria-label="Your note" autofocus required maxlength="1500" placeholder="What’s on your mind?" rows="5"></textarea>
        <div class="letter-details">
          <label>Your name <small>Optional</small>
            <input name="name" maxlength="80" placeholder="Name or nickname">
          </label>
          <label>Where can I reply? <small>Optional</small>
            <input name="reply" maxlength="160" placeholder="Email, phone, or social handle" autocapitalize="none" autocorrect="off">
          </label>
        </div>
        <input type="text" name="website" hidden tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="letter-status" role="alert" hidden></p>
        <div class="letter-foot">
          <p>${preview
            ? 'Only Haejun will receive your note.<br>This preview won’t send or save it.'
            : 'Emailed privately to Haejun via <a href="https://000form.com/express/privacy-policy" target="_blank" rel="noopener noreferrer">000Form</a>.<br>It won’t be posted on this site.'}</p>
          <button type="submit">${preview ? 'Preview note' : 'Send note'}</button>
        </div>
      </form>
      <div class="letter-result" tabindex="-1" hidden>
        <p class="letter-copy"></p>
        <p class="letter-signature"></p>
        <div class="letter-foot">
          <p>${preview ? 'Preview only. Nothing was sent or saved.' : 'Thank you for writing.'}</p>
          <button type="button">${preview ? 'Edit note' : 'Back to Office'}</button>
        </div>
      </div>
    </div>`
  dialog.append(paper)
  const form = paper.querySelector('form')
  const message = form.elements.message
  const submit = form.querySelector('button')
  const error = form.querySelector('.letter-status')
  const result = paper.querySelector('.letter-result')
  const title = paper.querySelector('h2')
  const exit = dialog.querySelector('.s-close')
  exit.removeAttribute('autofocus')
  let busy = false, id
  function showError(text) {
    error.hidden = false
    error.textContent = text
  }
  function setBusy(value) {
    busy = value
    for (const field of form.elements) field.disabled = value
    submit.textContent = value ? 'Sending…' : 'Send note'
    exit.disabled = value
  }
  dialog.addEventListener('cancel', event => {
    if (busy) event.preventDefault()
  })
  form.oninput = () => {
    id = undefined
    error.hidden = true
    message.setCustomValidity('')
  }
  result.querySelector('button').onclick = () => {
    if (!preview) return dialog.close()
    result.hidden = true
    form.hidden = false
    message.focus()
  }
  form.onsubmit = async event => {
    event.preventDefault()
    if (busy) return
    const data = Object.fromEntries(new FormData(form))
    for (const key of Object.keys(data)) data[key] = data[key].trim()
    if (!data.message) {
      message.setCustomValidity('Please write a note first.')
      return message.reportValidity()
    }
    if (preview) {
      result.querySelector('.letter-copy').textContent = data.message
      result.querySelector('.letter-signature').textContent = [data.name, data.reply].filter(Boolean).join(' · ')
    } else {
      error.hidden = true
      setBusy(true)
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 14000)
      try {
        id ||= crypto.randomUUID()
        const response = await fetch('/api/note', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          credentials: 'omit', redirect: 'error', cache: 'no-store', signal: controller.signal,
          body: JSON.stringify({...data, id})
        })
        if (response.status === 429) return showError('Please wait a little before sending again.')
        if (response.status === 400) return showError('Please check your note and contact details.')
        if (!response.ok || (await response.json()).ok !== true) {
          return showError('Couldn’t send your note. Try again or email hgu.haejun@gmail.com.')
        }
      } catch {
        return showError('Couldn’t confirm delivery. Your note is still here. Please try again.')
      } finally {
        clearTimeout(timer)
        setBusy(false)
      }
      form.reset()
      title.textContent = 'Note sent.'
    }
    form.hidden = true
    result.hidden = false
    result.focus()
  }
}
