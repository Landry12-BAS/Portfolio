// Czech text of LB-12's demo, the Demand Forecaster (lb-12.en.ts has the English). `satisfies` makes TypeScript refuse
// a missing or extra key. Typesetting for Czech is applied once to the whole language in ../cs.ts.
import type { Lb12Messages } from './lb-12.en'

const lb12 = {
  source: 'Čí prodeje',
  products: {
    weekend: 'Víkendová káva',
    growing: 'Rostoucí oblíbenec',
    moved: 'Přesunuto na lepší místo',
    own: 'Vaše čísla',
  },
  notes: {
    weekend: 'Stálé prodeje, každý víkend silnější. Snadný případ.',
    growing: 'Každý týden o něco víc. Předpověď musí v růstu pokračovat.',
    moved: 'Prodeje před pěti týdny vyskočily. Sledujte, jak se tu metoda splete.',
    own: 'Každý den na nový řádek, nejstarší první. Funguje i řádek „2026-01-31, 42“.',
  },
  own: {
    label: 'Denní prodeje',
    example: 'Vyplnit příklad',
    few: 'Načtených dní: {days}. Předpověď jich potřebuje alespoň {fewest}.',
    read: 'Načtených dní: {days}.',
  },
  chart: {
    title: 'Příští čtyři týdny',
    label: 'Denní prodeje za posledních dvanáct týdnů a předpověď na další čtyři s rozpětím.',
    sold: 'Prodáno',
    ahead: 'Předpověď s rozpětím, do kterého se prodeje vejdou v osmi případech z deseti',
    check: 'Co by řekla před čtyřmi týdny',
    showCheck: 'Ukázat zkoušku',
    past: 'Den {day}: prodáno {value}',
    future: 'Den +{day}: asi {middle}, nejspíš {low} až {high}',
    hint: 'Ukažte do grafu, nebo posuňte jezdcem pod ním, a přečtete si jednotlivé dny.',
    scrub: 'Den, který číst',
    table: 'Předpověď jako tabulka',
    day: 'Den',
    middle: 'Asi',
    low: 'Nejméně',
    high: 'Nejvíce',
  },
  check: {
    title: 'Dá se jí věřit?',
    text: 'Poslední čtyři týdny byly skryté a předpověděné z toho, co bylo předtím.',
    own: 'Tato předpověď',
    simple: 'Stejně jako minulý týden',
    off: 'vedle o {units} za den',
    wins: 'Předpověď vyhrála, takže se jí řiďte.',
    loses: 'Vyhrálo jednoduché pravidlo. Něco se změnilo a tahle metoda se to učí pomalu, takže podle ní neobjednávejte.',
  },
  order: {
    title: 'Kdy doobjednat',
    stock: 'Na skladě',
    delivery: 'Jak dlouho trvá dodání',
    units: '{units} ks',
    days: 'dní: {days}',
    today: 'Objednat dnes',
    in: 'Objednat za {days} dní',
    later: 'V příštích čtyřech týdnech není třeba objednávat',
    amount: 'Kolik',
    out: 'Zásoba dojde kolem dne {day}.',
    lasts: 'Zásoba vydrží celé čtyři týdny.',
    rule: 'Při objednávce v ten den zůstane regál plný alespoň v devatenácti případech z dvaceti.',
  },
} satisfies Lb12Messages

export default lb12
