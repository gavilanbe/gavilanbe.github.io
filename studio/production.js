// data.js sigue siendo la fuente de títulos, ediciones, enlaces y portadas.
import {EDITIONS} from '../editions.js'
import notes from './notes.json'
import {catalog} from './catalog.js'

window.EDITIONS=EDITIONS
window.GAMES=catalog(GAMES,notes)
