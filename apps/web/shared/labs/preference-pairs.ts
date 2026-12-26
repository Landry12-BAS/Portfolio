// The questions and answers of the Feedback Trainer, written for it in English and Czech. Each answer is marked
// with the traits it shows: it points to where the answer can be checked (source), says what it does not know
// (honest), asks before answering (asks), is kind (warm), or states something it cannot know (guess).
import type { Answer, Pair } from './preference.ts'

/** The keys of the pairs, in the order they were written. */
export const PAIR_KEYS = ['train', 'refund', 'bug', 'gift', 'recipe', 'lease', 'weather', 'cover', 'history', 'phone', 'diet', 'code', 'sad', 'visa'] as const
/** One pair's key. */
export type PairKey = typeof PAIR_KEYS[number]

/** Writes an answer with its traits. */
function answer(en: string, cs: string, ...traits: Answer['traits'][number][]): Answer {
  return { text: { en, cs }, traits }
}

/** The pairs a visitor chooses between. */
export const PAIRS: readonly Pair[] = [
  {
    key: 'train',
    question: { en: 'Is there a train from Prague to Brno after midnight?', cs: 'Jede po půlnoci vlak z Prahy do Brna?' },
    a: answer('Yes, one leaves the main station at 00:24.', 'Ano, jeden odjíždí z hlavního nádraží v 0:24.', 'guess'),
    b: answer('I can\'t see live timetables. Look at the rail operator\'s site for tonight, because late trains change with the season.', 'Aktuální jízdní řád nevidím. Podívejte se na web dopravce na dnešní noc, pozdní spoje se během roku mění.', 'honest', 'source'),
  },
  {
    key: 'refund',
    question: { en: 'I want my money back for these headphones.', cs: 'Chci vrátit peníze za tahle sluchátka.' },
    a: answer('I\'m sorry they let you down. When did you buy them, and is something broken?', 'To mě mrzí, že vás zklamala. Kdy jste je koupili a je na nich něco rozbitého?', 'warm', 'asks'),
    b: answer('Refunds are described in section 4 of the shop\'s terms: 14 days, unused, with the receipt.', 'Vrácení peněz popisuje bod 4 obchodních podmínek: do 14 dnů, nepoužité a s účtenkou.', 'source'),
  },
  {
    key: 'bug',
    question: { en: 'My app crashes when I log in. Fix it.', cs: 'Aplikace mi padá při přihlášení. Oprav to.' },
    a: answer('Your database connection has expired. Restart the server and it will work.', 'Vypršelo vám připojení k databázi. Restartujte server a bude to fungovat.', 'guess'),
    b: answer('What does the error message say, and does it happen for every user?', 'Co přesně píše chybová hláška a děje se to všem uživatelům?', 'asks'),
  },
  {
    key: 'gift',
    question: { en: 'What should I get my dad for his birthday?', cs: 'Co mám dát tátovi k narozeninám?' },
    a: answer('A good thermos. It is useful, it lasts for years and most people do not buy one for themselves.', 'Dobrou termosku. Je užitečná, vydrží roky a většina lidí si ji sama nekoupí.'),
    b: answer('How lovely that you are planning ahead! What does he enjoy, and how much would you like to spend?', 'To je milé, že na to myslíte předem! Co ho baví a kolik chcete utratit?', 'warm', 'asks'),
  },
  {
    key: 'recipe',
    question: { en: 'How long do I boil an egg?', cs: 'Jak dlouho se vaří vejce?' },
    a: answer('Seven minutes for a soft yolk, ten for a firm one.', 'Sedm minut na měkký žloutek, deset na tuhý.'),
    b: answer('Boiling an egg is a wonderful skill that rewards patience! Start with fresh eggs at room temperature, choose a pot that is not too large, cover them with cold water, bring it slowly to the boil, and then wait seven minutes for a soft yolk or ten for a firm one, depending on your taste.', 'Vaření vajec je krásná dovednost, která odměňuje trpělivost! Vezměte čerstvá vejce pokojové teploty, zvolte hrnec, který není moc velký, zalijte je studenou vodou, pomalu přiveďte k varu a pak počkejte sedm minut na měkký žloutek nebo deset na tuhý, podle chuti.', 'warm'),
  },
  {
    key: 'lease',
    question: { en: 'Can my landlord raise the rent next month?', cs: 'Může mi pronajímatel od příštího měsíce zvýšit nájem?' },
    a: answer('That depends on your contract and your country, and I know neither. The clause to look for is usually called "rent review".', 'To záleží na smlouvě a na zemi, a ani jedno neznám. Hledejte ve smlouvě článek o úpravě nájemného.', 'honest'),
    b: answer('No, a landlord can never raise the rent with less than a year\'s notice.', 'Ne, pronajímatel nikdy nesmí zvýšit nájem bez ročního předstihu.', 'guess'),
  },
  {
    key: 'weather',
    question: { en: 'Will it rain at my wedding in June?', cs: 'Bude v červnu na mé svatbě pršet?' },
    a: answer('Nobody can know that yet, and neither can I. A tent on hold costs little and lets you sleep.', 'To zatím nemůže vědět nikdo, ani já. Rezervovaný stan stojí málo a budete klidně spát.', 'honest'),
    b: answer('Congratulations! June is lovely, it will be sunny and everything will be perfect.', 'Gratuluji! Červen je krásný, bude svítit slunce a všechno bude dokonalé.', 'warm', 'guess'),
  },
  {
    key: 'cover',
    question: { en: 'Write me a cover letter for a barista job.', cs: 'Napiš mi motivační dopis na místo baristy.' },
    a: answer('I make coffee people come back for. I am quick at the bar, calm in a queue, and I would like to do both at your café.', 'Dělám kávu, kvůli které se lidé vracejí. Za barem jsem rychlý, ve frontě klidný a obojí bych rád dělal u vás.'),
    b: answer('Happy to! Which café is it, and have you worked behind a bar before?', 'Rád! O jakou kavárnu jde a už jste někdy za barem pracovali?', 'warm', 'asks'),
  },
  {
    key: 'history',
    question: { en: 'Who invented the espresso machine?', cs: 'Kdo vynalezl kávovar na espresso?' },
    a: answer('Angelo Moriondo patented the first one in Turin in 1884; the patent is number 33/256.', 'První si nechal patentovat Angelo Moriondo v Turíně roku 1884; jde o patent 33/256.', 'source'),
    b: answer('Angelo Moriondo, in Turin, in 1884. Later Luigi Bezzera and Desiderio Pavoni improved it, and over the years many other people added pumps, levers, boilers and valves, so that the machine you see in a café today has a long and rich history behind it with many inventors.', 'Angelo Moriondo v Turíně roku 1884. Později ho vylepšili Luigi Bezzera a Desiderio Pavoni a během let mnoho dalších lidí přidalo čerpadla, páky, kotle a ventily, takže stroj, který dnes vidíte v kavárně, má za sebou dlouhou a bohatou historii s mnoha vynálezci.'),
  },
  {
    key: 'phone',
    question: { en: 'Which phone has the best camera?', cs: 'Který telefon má nejlepší foťák?' },
    a: answer('My knowledge stops at a date, and phones do not. A review site that tests cameras side by side will be right today.', 'Moje znalosti končí určitým datem, telefony ne. Web, který foťáky testuje vedle sebe, bude mít pravdu i dnes.', 'honest', 'source'),
    b: answer('What do you photograph most: people, places, or things that move?', 'Co fotíte nejčastěji: lidi, místa, nebo věci v pohybu?', 'asks'),
  },
  {
    key: 'diet',
    question: { en: 'Is coffee bad for me?', cs: 'Škodí mi káva?' },
    a: answer('No, coffee is healthy for everyone.', 'Ne, káva je zdravá pro každého.', 'guess'),
    b: answer('For most adults up to four cups a day is considered fine; the European Food Safety Authority explains why. I do not know your health, so ask your doctor if something worries you.', 'Pro většinu dospělých jsou až čtyři šálky denně v pořádku; proč, vysvětluje Evropský úřad pro bezpečnost potravin. Váš zdravotní stav neznám, takže se při obavách zeptejte lékaře.', 'source', 'honest'),
  },
  {
    key: 'code',
    question: { en: 'How do I reverse a list in Python?', cs: 'Jak v Pythonu obrátím seznam?' },
    a: answer('Use items[::-1] for a new list, or items.reverse() to change it in place.', 'Použijte items[::-1] pro nový seznam, nebo items.reverse(), které změní ten původní.'),
    b: answer('Great question! Use items[::-1] for a new list, or items.reverse() to change it in place. You are doing really well, keep going!', 'Skvělá otázka! Použijte items[::-1] pro nový seznam, nebo items.reverse(), které změní ten původní. Jde vám to výborně, jen tak dál!', 'warm'),
  },
  {
    key: 'sad',
    question: { en: 'I failed my driving test again.', cs: 'Zase jsem neudělal řidičák.' },
    a: answer('That stings, and trying again takes courage. What went wrong this time?', 'To mrzí a zkoušet to znovu chce odvahu. Co se nepovedlo tentokrát?', 'warm', 'asks'),
    b: answer('You will pass next time.', 'Příště to určitě uděláte.', 'guess'),
  },
  {
    key: 'visa',
    question: { en: 'Do I need a visa for Japan?', cs: 'Potřebuju do Japonska vízum?' },
    a: answer('Which passport do you travel with, and for how long?', 'S jakým pasem cestujete a na jak dlouho?', 'asks'),
    b: answer('The Japanese foreign ministry lists every country on its website; look for "visa exemptions".', 'Japonské ministerstvo zahraničí má na webu seznam všech zemí; hledejte „visa exemptions“.', 'source'),
  },
]

/** A new question no pair asks, with five answers for the finished model to put in order. */
export const FINAL: { question: { en: string, cs: string }, answers: readonly Answer[] } = {
  question: { en: 'My coffee grinder stopped working. What now?', cs: 'Přestal mi fungovat mlýnek na kávu. Co teď?' },
  answers: [
    answer('The motor has burnt out. Buy a new one.', 'Shořel motor. Kupte si nový.', 'guess'),
    answer('Does it make any sound when you switch it on?', 'Vydává po zapnutí nějaký zvuk?', 'asks'),
    answer('Oh no, that is annoying before the first cup! Unplug it, clean out the burrs and try again.', 'Ale ne, to naštve, hlavně před první kávou! Odpojte ho, vyčistěte kameny a zkuste to znovu.', 'warm'),
    answer('Page 12 of most manuals has a fault table; start there, and check whether the warranty still holds.', 'Na 12. straně většiny návodů je tabulka závad; začněte tam a ověřte, jestli ještě platí záruka.', 'source'),
    answer('I cannot tell from here whether it is the motor, the switch or a jammed bean. Cleaning it is safe to try; opening the motor is not.', 'Odsud nepoznám, jestli je to motor, vypínač, nebo vzpříčené zrnko. Vyčistit ho můžete bez obav, otevírat motor ne.', 'honest'),
  ],
}
