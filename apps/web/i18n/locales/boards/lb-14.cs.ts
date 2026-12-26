// Czech text of LB-14's demo, the Text Trainer (lb-14.en.ts has the English). `satisfies` makes TypeScript refuse a
// missing or extra key. Typesetting for Czech is applied once to the whole language in ../cs.ts.
import type { Lb14Messages } from './lb-14.en'

const lb14 = {
  train: {
    title: 'Natrénujte ho',
    text: 'Model přečte {sentences} vět, a to {passes}krát dokola. Po každém průchodu skládá zkoušku: jeden čtvereček je jedna věta, kterou nikdy nečetl.',
    start: 'Trénovat od nuly',
    running: 'Průchod {pass} z {passes}',
    chart: 'Jak moc se model mýlil po každém průchodu větami',
    first: 'první průchod',
    last: '{passes}. průchod',
    score: 'Správně {right} z {total}',
    seconds: 'Natrénováno za {seconds} s v tomto prohlížeči.',
  },
  test: {
    title: 'Zkouška projekt po projektu',
    row: '{name}: správně {right} z {total}',
    key: 'Plný: správně. Prázdný: špatně.',
  },
  ask: {
    title: 'Zeptejte se ho',
    label: 'Popište práci česky nebo anglicky',
    placeholder: 'Naše dodávka každé ráno najezdí moc kilometrů',
    opening: 'Naše dodávka každé ráno najezdí moc kilometrů',
    best: 'To zní na projekt {name}.',
    unsure: 'Žádný projekt nevyčnívá. Nejblíž je {name}.',
    empty: 'Napište pár slov.',
    words: 'Čím silnější čára pod slovem, tím víc mluvilo pro ten projekt.',
  },
  teach: {
    title: 'Naučte ho',
    text: 'Plete se? Řekněte, ke kterému projektu věta výše patří, a natrénujte ho znovu.',
    label: 'Patří k projektu',
    add: 'Přidat jako lekci',
    list: 'Vaše lekce',
    none: 'Zatím žádné lekce.',
    remove: 'Zapomenout „{text}“',
    again: 'Trénovat znovu s vašimi lekcemi',
    full: 'Víc než čtyřicet lekcí nepřijme.',
  },
  wrong: {
    title: 'Co stále plete',
    none: 'Nic. Zkuste ho naučit něco těžšího.',
    said: 'Řekl {guess}, správně je {truth}.',
  },
} satisfies Lb14Messages

export default lb14
