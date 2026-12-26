// Czech text of LB-16's demo, the Sketch Trainer (lb-16.en.ts has the English). `satisfies` makes TypeScript refuse a
// missing or extra key. Typesetting for Czech is applied once to the whole language in ../cs.ts.
import type { Lb16Messages } from './lb-16.en'

const lb16 = {
  draw: {
    title: 'Něco nakreslete',
    pad: 'Kreslicí plocha',
    hint: 'Nakreslete kruh, čtverec, trojúhelník, křížek nebo vlnku',
    example: 'Nakreslit za mě',
    clear: 'Smazat',
    waiting: 'Síť se učí ze svých {drawings} prvních kreseb…',
    ready: 'Kreslete a síť se bude rozhodovat už během toho.',
    says: 'Říká: {name}.',
    unsure: 'Není si jistá. Nejblíž je {name}.',
    seen: 'Co vidí: vaši kresbu na 16 krát 16 čtverečcích',
  },
  teach: {
    title: 'Naučte ji',
    text: 'Řekněte, co na kresbě je, a stane se z ní lekce. Nový symbol nejdřív pojmenujte a pak ho nakreslete asi pětkrát.',
    save: 'Na kresbě je…',
    name: 'Název nového symbolu',
    placeholder: 'hvězda',
    add: 'Přidat symbol',
    full: 'Víc než osm druhů se nenaučí.',
    taken: 'Symbol s tímto názvem už zná.',
    lessons: 'Vaše lekce',
    none: 'Zatím žádné lekce. Nejdřív něco nakreslete.',
    remove: 'Zapomenout tuto kresbu: {name}',
    train: 'Trénovat znovu s vašimi lekcemi',
    running: 'Průchod {pass} z {passes}',
    chart: 'Jak moc se síť mýlila po každém průchodu kresbami',
    trained: 'Natrénováno na {drawings} kresbách za {seconds} s.',
    untaught: 'Symbol „{name}“ se ještě neučila.',
  },
  inside: {
    title: 'Podívejte se dovnitř',
    text: 'Každá dlaždice je jeden z 24 skrytých neuronů. Tmavé čtverečky ho posilují, barevné tlumí. Při kreslení jsou orámované ty, které odpovídají.',
    label: 'Skrytý neuron {unit}',
  },
} satisfies Lb16Messages

export default lb16
