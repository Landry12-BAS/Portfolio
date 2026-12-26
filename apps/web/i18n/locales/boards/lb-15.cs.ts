// Czech text of LB-15's demo, the Feedback Trainer (lb-15.en.ts has the English). `satisfies` makes TypeScript refuse a
// missing or extra key. Typesetting for Czech is applied once to the whole language in ../cs.ts.
import type { Lb15Messages } from './lb-15.en'

const lb15 = {
  choose: {
    title: 'Která odpověď je lepší?',
    progress: 'Volba {at} z {all}',
    question: 'Někdo se ptá',
    pick: 'Tahle',
    sealed: 'Model už má svůj tip. Vyberte a uvidíte ho.',
    early: 'Po třech volbách začne model hádat tu vaši.',
    right: 'Vybrali jste, co model tipoval. Byl si jistý na {sure} %.',
    wrong: 'Model tipoval tu druhou, jistý si byl na {sure} %. Právě se z toho poučil.',
    record: 'Uhodnuto: {right} z {asked}',
    done: 'To byla poslední dvojice. Váš model je natrénovaný.',
    undo: 'Vzít zpět poslední volbu',
    restart: 'Začít znovu',
  },
  people: {
    label: 'Nebo nechte všech čtrnáct vybrat někoho jiného',
    careful: 'Někdo pečlivý',
    hurried: 'Někdo ve spěchu',
    chatty: 'Někdo osamělý',
  },
  learned: {
    title: 'Co ho učíte',
    empty: 'Zatím nic: každá odpověď má stejnou cenu.',
    punished: 'méně',
    rewarded: 'více',
    row: '{trait}: {value}',
    text: 'Těchto šest čísel je celý model.',
  },
  warn: {
    guess: 'Pozor: odměňujete sebejisté tipy. AI trénovaná na tomhle by si vymýšlela.',
    long: 'Pozor: odměňujete délku. AI trénovaná na tomhle by se rozkecala.',
  },
  result: {
    title: 'Jak by teď odpověděl',
    text: 'Tuhle otázku nikdy neviděl. Pět odpovědí řadí tak, jak byste je seřadili vy, a s každou vaší volbou je přeskládá.',
    first: 'Tohle by řekl',
  },
} satisfies Lb15Messages

export default lb15
