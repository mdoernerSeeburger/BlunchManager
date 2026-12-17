import '@fontsource-variable/dm-sans'
import '@fontsource/dm-serif-display/latin-400.css'
import './style.css'
import { App } from './app'

const root = document.querySelector<HTMLElement>('#app')
if (!root) throw new Error('App-Element fehlt.')
new App(root).start()
