import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { countVisit } from './visits'
import '@fontsource/im-fell-double-pica-sc/latin-400.css'
import '@fontsource/alegreya/latin-500.css'
import '@fontsource/alegreya/latin-500-italic.css'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya-sans/latin-500.css'
import '@fontsource/alegreya-sans/latin-700.css'
import './style.css'

const app = createApp(App).use(createPinia())

// If an error leaves nothing on screen, say so instead of showing an empty page.
app.config.errorHandler = (error) => {
  console.error(error)
  setTimeout(() => {
    const root = document.querySelector('#app')
    if (!root || root.querySelector('main')) return
    root.innerHTML = '<div class="boot" role="alert">Something went wrong<button class="btn btn-main">Reload the game</button></div>'
    root.querySelector('button')?.addEventListener('click', () => location.reload())
  })
}

app.mount('#app')
countVisit()
