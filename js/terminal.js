const toggle = document.querySelector('#terminal-toggle')
const terminal = document.querySelector('#terminal')
const log = terminal.querySelector('.terminal-log')
const form = terminal.querySelector('form')
const input = terminal.querySelector('input')
const identity = 'Giordano Fabrizi · Sviluppatore web · Roma'
const help = [
  'whoami          Mostra il profilo',
  'ls progetti     Elenca i progetti per categoria',
  'play <gioco>    Mostra il link alla demo',
  'clear           Pulisce il terminale',
  'exit            Chiude il terminale',
  'help            Mostra i comandi',
].join('\n')

let previousCommand = ''
let catalog

function scrollToPrompt() {
  log.scrollTop = log.scrollHeight
  terminal.closest('footer').scrollIntoView({ block: 'end', inline: 'nearest' })
}

function line(text, className = '') {
  const element = document.createElement('p')
  element.className = className
  element.textContent = text
  log.append(element)
  scrollToPrompt()
  return element
}

function closeTerminal() {
  terminal.hidden = true
  toggle.setAttribute('aria-expanded', 'false')
  log.replaceChildren()
  input.value = ''
  toggle.focus()
}

toggle.addEventListener('click', () => {
  if (!terminal.hidden) return closeTerminal()
  terminal.hidden = false
  toggle.setAttribute('aria-expanded', 'true')
  line(identity)
  input.focus()
})

terminal.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeTerminal()
  if (event.key === 'ArrowUp' && event.target === input && previousCommand) {
    event.preventDefault()
    input.value = previousCommand
    input.setSelectionRange(input.value.length, input.value.length)
  }
})

function slug(title) {
  return title.toLowerCase().trim().replace(/\s+/g, '-')
}

async function catalogReply(command, output) {
  try {
    catalog ??= fetch('/data/progetti.json').then(response => {
      if (!response.ok) throw new Error('Catalogo non disponibile')
      return response.json()
    })
    const projects = await catalog
    if (command === 'ls progetti') {
      const categories = new Map()
      for (const project of projects) {
        if (!categories.has(project.categoria)) categories.set(project.categoria, [])
        categories.get(project.categoria).push(project.titolo)
      }
      output.textContent = Array.from(categories, ([name, titles]) => name + '\n  ' + titles.join('\n  ')).join('\n')
    } else {
      const games = projects.filter(project => project.categoria === 'Giochi' && project.demo)
      const game = games.find(project => slug(project.titolo) === slug(command.slice(4)))
      if (game) {
        const link = document.createElement('a')
        link.href = game.demo
        link.target = '_blank'
        link.rel = 'noopener'
        link.textContent = 'Apri la demo ↗'
        output.replaceChildren(game.titolo + ' · ' + game.anno + '\n', link)
      } else {
        const suggestions = games.map(project => slug(project.titolo)).filter(name => name !== 'super-tris')
        output.textContent = 'Usa play <gioco>. Giochi disponibili: ' + suggestions.join(', ')
      }
    }
  } catch {
    catalog = undefined
    output.textContent = 'Catalogo non disponibile. Riprova.'
  }
  if (output === log.lastElementChild && document.activeElement === input) scrollToPrompt()
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const raw = input.value.trim()
  if (!raw) return
  previousCommand = raw
  input.value = ''
  input.focus()
  line('gf:~$ ' + raw, 'echo')
  const command = raw.toLowerCase().replace(/\s+/g, ' ')
  switch (command) {
    case 'whoami': return line(identity)
    case 'help': return line(help)
    case 'ls -a': return line('progetti/\n.segreto')
    case 'cat .segreto': return line('Hai trovato il livello bonus.\nLa prossima mossa è tua: play super-tris')
    case 'clear': return log.replaceChildren()
    case 'exit': return closeTerminal()
  }
  if (command === 'ls progetti' || command === 'play' || command.startsWith('play ')) {
    catalogReply(command, line('Caricamento…'))
  } else {
    line('Comando sconosciuto. Digita help.')
  }
})
