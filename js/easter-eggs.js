export function setupGames(header) {
  const logo = header.querySelector('.brand')
  const dialog = header.querySelector('#bonus-game')
  const title = dialog.querySelector('h2')
  const message = dialog.querySelector('.game-message')
  const choices = dialog.querySelector('.game-choices')
  const demo = dialog.querySelector('.game-demo')
  const retry = dialog.querySelector('.game-retry')
  const close = dialog.querySelector('.game-close')
  const cursor = document.querySelector('.cursor')
  let timers = []
  let opener

  function cancelTimers() {
    timers.forEach(clearTimeout)
    timers = []
  }

  function start(label, trigger) {
    cancelTimers()
    opener = trigger
    title.textContent = label
    choices.replaceChildren()
    demo.hidden = true
    retry.hidden = true
    if (!dialog.open) dialog.showModal()
  }

  function choice(label, onClick) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.addEventListener('click', onClick)
    choices.append(button)
    return button
  }

  function finish(text, restart, gameName, url) {
    message.textContent = text
    for (const button of choices.children) button.disabled = true
    retry.hidden = false
    retry.onclick = restart
    if (url) {
      demo.href = url
      demo.textContent = gameName + ' ↗'
      demo.hidden = false
    }
    retry.focus()
  }

  function memory() {
    start('Memoria', logo)
    message.textContent = 'Ricorda la sequenza di tre tasti.'
    const sequence = Array.from({ length: 3 }, () => Math.floor(Math.random() * 4))
    let step = 0
    const keys = Array.from({ length: 4 }, (_, index) => {
      const button = choice(String(index + 1), () => {
        if (sequence[step] !== index) {
          finish('Sequenza diversa. Vuoi riprovare?', memory)
        } else if (++step === sequence.length) {
          finish('Sequenza esatta!', memory, 'Visual Memory Game', 'https://giordanofabrizii.github.io/Visual-Memory-Game')
        } else {
          message.textContent = step + ' di 3. Scegli il prossimo tasto.'
        }
      })
      button.disabled = true
      return button
    })
    sequence.forEach((index, turn) => {
      const delay = 450 + turn * 850
      timers.push(setTimeout(() => {
        keys[index].classList.add('lit')
        message.textContent = 'Tasto ' + (index + 1)
      }, delay))
      timers.push(setTimeout(() => {
        keys[index].classList.remove('lit')
        message.textContent = '·'
      }, delay + 550))
    })
    timers.push(setTimeout(() => {
      keys.forEach(key => { key.disabled = false })
      message.textContent = 'Ripeti la sequenza.'
      keys[0].focus()
    }, 3000))
  }

  function colors() {
    start('Indovina il verde', cursor)
    message.textContent = 'Quale verde hai visto nel cursore?'
    const accent = getComputedStyle(cursor).getPropertyValue('--accent').trim().toUpperCase()
    const samples = accent === '#315D3B' ? ['#486B35', '#305950'] : ['#BBD38E', '#95CFB4']
    samples.splice(Math.floor(Math.random() * 3), 0, accent)
    const buttons = samples.map((color, index) => {
      const button = choice(String(index + 1), () => {
        buttons.forEach((sample, i) => { sample.textContent = samples[i] })
        const result = color === accent ? 'Esatto!' : 'Il verde del cursore è ' + accent + '.'
        finish(result, colors, 'Guess the Color', 'https://giordanofabrizii.github.io/color-guessing-game/')
      })
      button.style.backgroundColor = color
      button.style.color = accent === '#315D3B' ? '#fff' : '#141715'
      button.setAttribute('aria-label', 'Campione ' + (index + 1))
      return button
    })
    buttons[0].focus()
  }

  close.addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => {
    cancelTimers()
    opener.focus()
  })
  cursor?.addEventListener('click', colors)

  let hold
  let held = false
  logo.title = 'Tieni premuto o premi Spazio per giocare'
  logo.setAttribute('aria-keyshortcuts', 'Space')
  logo.addEventListener('keydown', event => {
    if (event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) memory()
    }
  })
  logo.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return
    clearTimeout(hold)
    held = false
    hold = setTimeout(() => {
      held = true
      memory()
    }, 1000)
  })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) {
    logo.addEventListener(type, () => clearTimeout(hold))
  }
  logo.addEventListener('contextmenu', event => {
    if (event.pointerType === 'touch' || held) event.preventDefault()
  })
  logo.addEventListener('click', event => {
    if (held && event.detail > 0) event.preventDefault()
    held = false
  })
}
