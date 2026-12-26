// Czech text of LB-11's demo, the Route Planner (lb-11.en.ts has the English). `satisfies` makes TypeScript refuse a
// missing or extra key. Typesetting for Czech is applied once to the whole language in ../cs.ts.
import type { Lb11Messages } from './lb-11.en'

const lb11 = {
  title: 'Dnešní rozvoz',
  intro: 'Kliknutím do mapy přidáte zastávku. Čtverec je sklad a větší tečka znamená víc přepravek.',
  map: 'Mapa dne: zastávek {stops}, dodávek {vans}',
  start: 'Naplánovat trasy',
  running: 'Plánuji',
  again: 'Naplánovat znovu',
  asListed: 'Zpět k seznamu',
  newDay: 'Jiný den',
  now: 'Všechny dodávky dohromady',
  km: '{km} km',
  tried: 'Vyzkoušeno změn: {tried} z {all}',
  vans: 'Dodávky',
  capacity: 'Přepravek do jedné dodávky',
  tooMuch: 'Na dnešek je {crates} přepravek a do dodávek se vejde {room}. Plán ukazuje, která by byla přetížená.',
  compare: {
    title: 'Je ten plán dobrý?',
    listed: 'V pořadí ze seznamu',
    nearest: 'Vždy k nejbližší zastávce',
    planned: 'Podle plánu',
    waiting: 'zatím bez plánu',
    saved: 'Plán je o {km} km kratší než jízda vždy k nejbližší zastávce.',
    same: 'Pro tento den je jízda k nejbližší zastávce stejně dobrá jako plán.',
  },
  rounds: {
    title: 'Trasy',
    van: 'Dodávka {van}',
    load: '{km} km, přepravky {crates} z {capacity}',
    over: 'Přetížená: přepravek {crates}, místo pro {capacity}',
    empty: 'Zůstává ve skladu',
  },
  list: {
    title: 'Zastávky',
    name: 'Kam',
    crates: 'Přepravky',
    van: 'Dodávka',
    remove: 'Odebrat: {name}',
    add: 'Přidat zastávku',
    full: 'Víc než třicet se jich na mapu nevejde.',
    empty: 'Žádné zastávky. Přidejte je kliknutím do mapy.',
  },
} satisfies Lb11Messages

export default lb11
