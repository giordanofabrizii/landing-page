import { setupGames } from './easter-eggs.js'

console.info('Se stai leggendo qui, prova a cliccare sul mio nome nel footer.')

// Il sito ha storicamente salvato "light" per la palette scura.
const themeRoot = document.documentElement
themeRoot.classList.add(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light')

fetch('/partials/header.html')
  .then(response => {
    if (!response.ok) throw new Error('Impossibile caricare la navigazione')
    return response.text()
  })
  .then(html => {
    const header = document.getElementById('header')
    header.innerHTML = html
    setupGames(header)
    const activePath = document.body.classList.contains('home') ? '/' : '/progetti'
    header.querySelector('nav a[href="' + activePath + '"]').setAttribute('aria-current', 'page')
    const toggle = header.querySelector('#theme-toggle')
    function updateLabel() {
      toggle.setAttribute('aria-label', themeRoot.classList.contains('light') ? 'Attiva tema chiaro' : 'Attiva tema scuro')
    }
    updateLabel()
    toggle.addEventListener('click', () => {
      const current = themeRoot.classList.contains('light') ? 'light' : 'dark'
      const next = current === 'light' ? 'dark' : 'light'
      themeRoot.classList.replace(current, next)
      localStorage.setItem('theme', next)
      updateLabel()
    })
  })
  .catch(console.error)

const container = document.querySelector('.scrollTopContainer')
if (container) {
  const button = document.getElementById('scrollTopBtn')
  container.addEventListener('scroll', () => {
    button.style.display = container.scrollTop > 200 ? 'flex' : 'none'
  })
  button.addEventListener('click', () => container.scrollTo({ top: 0, behavior: 'smooth' }))
}
