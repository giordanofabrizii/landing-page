const toggle = document.querySelector('#terminal-toggle')
const terminal = document.querySelector('#terminal')
const log = terminal.querySelector('.terminal-log')
const form = terminal.querySelector('form')
const input = terminal.querySelector('input')
const help = [
  'whoami          Mostra il nome',
  'ls progetti     Elenca i progetti per categoria',
  'play <gioco>    Mostra il link alla demo',
  'history         Elenca gli ultimi comandi digitati',
  'git log         Mostra le tappe del mio percorso',
  'wireframe       Mostra la struttura della pagina',
  'clear           Pulisce il terminale',
  'exit            Chiude il terminale',
  'help            Mostra i comandi',
].join('\n')

const recentCommands = []
const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]
let board
let catalog
let wireframeTimer

function hideWireframe() {
  clearTimeout(wireframeTimer)
  wireframeTimer = undefined
  for (const block of document.querySelectorAll('[data-wireframe]')) {
    delete block.dataset.wireframe
  }
}

function showWireframe() {
  clearTimeout(wireframeTimer)
  for (const block of document.querySelectorAll('header, main, main section, article, figure, .preview, .details, footer')) {
    block.dataset.wireframe = block.matches('.preview, .details') ? '.' + block.className : block.localName
  }
  wireframeTimer = setTimeout(hideWireframe, 10000)
  line('Struttura visibile per 10 secondi. Premi Esc per uscire.')
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && wireframeTimer !== undefined) {
    event.preventDefault()
    event.stopPropagation()
    hideWireframe()
  }
}, true)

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
  hideWireframe()
  board = undefined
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
  scrollToPrompt()
  input.focus()
})

terminal.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeTerminal()
  if (event.key === 'ArrowUp' && event.target === input && recentCommands.length) {
    event.preventDefault()
    input.value = recentCommands.at(-1)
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
        const suggestions = games.map(project => slug(project.titolo))
        output.textContent = 'Usa play <gioco>. Giochi disponibili: ' + suggestions.join(', ')
      }
    }
  } catch {
    catalog = undefined
    output.textContent = 'Catalogo non disponibile. Riprova.'
  }
  if (output === log.lastElementChild && document.activeElement === input) scrollToPrompt()
}

function showBoard() {
  const cells = board.map((mark, index) => mark || String(index + 1))
  const rows = [0, 3, 6].map(start => cells.slice(start, start + 3).join(' | '))
  line(rows.join('\n--+---+--\n'))
}

function finishTurn(mark) {
  const won = winningLines.some(row => row.every(index => board[index] === mark))
  if (!won && board.includes('')) return false
  showBoard()
  if (!won) line('Pareggio!')
  else line(mark === 'X' ? 'Hai vinto!' : 'Ha vinto il terminale.')
  board = undefined
  catalogReply('play super-tris', line('Caricamento…'))
  return true
}

function terminalMove() {
  // Completa un tris o blocca quello del giocatore.
  for (const mark of ['O', 'X']) {
    for (const row of winningLines) {
      const empty = row.find(index => !board[index])
      if (empty !== undefined && row.filter(index => board[index] === mark).length === 2) return empty
    }
  }
  return [4, 0, 2, 6, 8, 1, 3, 5, 7].find(index => !board[index])
}

function playTurn(command) {
  if (!/^[1-9]$/.test(command)) return line('Scegli una casella da 1 a 9.')
  const index = Number(command) - 1
  if (board[index]) return line('Casella occupata. Scegline una libera.')
  board[index] = 'X'
  if (finishTurn('X')) return
  board[terminalMove()] = 'O'
  if (!finishTurn('O')) showBoard()
}

form.addEventListener('submit', event => {
  event.preventDefault()
  const raw = input.value.trim()
  if (!raw) return
  recentCommands.push(raw)
  if (recentCommands.length > 20) recentCommands.shift()
  input.value = ''
  input.focus()
  line('gf:~$ ' + raw, 'echo')
  const command = raw.toLowerCase().replace(/\s+/g, ' ')
  switch (command) {
    case 'whoami': return line('Giordano Fabrizi')
    case 'help': return line(help)
    case 'wireframe': return showWireframe()
    case 'ls -a': return line('progetti/\n.segreto')
    case 'cat .segreto': return line('Digita tris per iniziare una partita.')
    case 'history': return line(recentCommands.join('\n'))
    case 'git log':
    case 'git log --oneline': return line([
      '2025-03  feat: inizio a sviluppare applicazioni web in NATLA',
      '2024-10  feat: completo il master in sviluppo web di Boolean Careers',
      '2023-07  init: inizio a realizzare giochi web come freelance',
    ].join('\n'))
    case 'tris':
      board = Array(9).fill('')
      line('Tu sei X, il terminale è O. Scegli una casella da 1 a 9.')
      return showBoard()
    case 'clear': return log.replaceChildren()
    case 'exit': return closeTerminal()
  }
  if (command === 'ls progetti' || command === 'play' || command.startsWith('play ')) {
    catalogReply(command, line('Caricamento…'))
  } else if (command === 'sudo' || command.startsWith('sudo ')) {
    line('Permesso negato. Anche qui si passa dalla code review.')
  } else if (board) {
    playTurn(command)
  } else {
    line('Comando sconosciuto. Digita help.')
  }
})
