// LB-13 Privacy Filter: takes personal data out of a text before it is pasted into an AI, and puts it back into
// the answer. Everything runs in the visitor's browser. What can be proved is proved: a card number must pass
// its check digit (Luhn), an IBAN its remainder (ISO 13616), a Czech birth number its division by eleven and a
// company number its weights, so an order number is not mistaken for one of them. Names cannot be proved, so
// they are found by what stands around them and by a list of common first names, and some will be missed: the
// page shows how many on a labelled set.

/** What the filter looks for, in the order it prefers when two finds overlap. */
export const KINDS = ['secret', 'email', 'iban', 'card', 'birthNumber', 'companyId', 'phone', 'ip', 'address', 'name'] as const
/** One kind of personal data. */
export type Kind = typeof KINDS[number]

/** One piece of personal data in a text. */
export interface Find {
  kind: Kind
  start: number
  end: number
  value: string
}

/** A text with its personal data replaced, and what each stand-in stood for. */
export interface Masked {
  text: string
  /** The stand-in, such as `[EMAIL_1]`, and the value it replaced. */
  key: Map<string, string>
}

/** How the stand-ins are named: words a model will copy into its answer unchanged. */
const TAGS: Readonly<Record<Kind, string>> = {
  secret: 'SECRET',
  email: 'EMAIL',
  iban: 'IBAN',
  card: 'CARD',
  birthNumber: 'BIRTH_NUMBER',
  companyId: 'COMPANY_ID',
  phone: 'PHONE',
  ip: 'IP_ADDRESS',
  address: 'ADDRESS',
  name: 'NAME',
}

/** Keeps only the digits of a text. */
function digitsOf(text: string): string {
  return text.replace(/\D/g, '')
}

/** Checks a payment card number's last digit (Luhn). */
export function isCardNumber(text: string): boolean {
  const digits = digitsOf(text)
  if (digits.length < 13 || digits.length > 19 || /^0+$/.test(digits)) return false
  let sum = 0
  for (let place = 0; place < digits.length; place += 1) {
    let digit = Number(digits[digits.length - 1 - place])
    if (place % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2
    sum += digit
  }
  return sum % 10 === 0
}

/** Checks an international account number: letters become numbers, and the whole must leave 1 when divided by 97. */
export function isIban(text: string): boolean {
  const plain = text.replace(/\s/g, '').toUpperCase()
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(plain)) return false
  let remainder = 0
  for (const char of plain.slice(4) + plain.slice(0, 4)) {
    const value = /\d/.test(char) ? char : String(char.charCodeAt(0) - 55)
    for (const digit of value) remainder = (remainder * 10 + Number(digit)) % 97
  }
  return remainder === 1
}

/** Checks a Czech birth number: a real month and day, and ten digits that divide by eleven. */
export function isBirthNumber(text: string): boolean {
  const digits = digitsOf(text)
  if (digits.length !== 10) return false
  const month = Number(digits.slice(2, 4)) % 50
  const plainMonth = month > 20 ? month - 20 : month
  const day = Number(digits.slice(4, 6))
  if (plainMonth < 1 || plainMonth > 12 || day < 1 || day > 31) return false
  const head = Number(digits.slice(0, 9)) % 11
  return Number(digits) % 11 === 0 || (head === 10 && digits.endsWith('0'))
}

/** Checks a Czech company number (IČO): seven weighted digits decide the eighth. */
export function isCompanyId(text: string): boolean {
  const digits = digitsOf(text)
  if (digits.length !== 8) return false
  const sum = [8, 7, 6, 5, 4, 3, 2].reduce((total, weight, place) => total + weight * Number(digits[place]), 0)
  return (11 - (sum % 11)) % 10 === Number(digits[7])
}

/** Common first names in Czech, Slovak and English, without accents and in lower case, as `plain` writes them. */
const FIRST_NAMES = new Set(('adam adela ales alena alex alexandra alice alzbeta amy andrea andrew anna aneta anthony antonin barbora ben benjamin blanka brian charles charlotte '
  + 'chris christopher claire dana daniel daniela david denisa dominik edward eliska emily emma erik eva filip frantisek george hana hannah harry helena ivana ivo jack jakub james jan jana jane '
  + 'jarmila jaromir jaroslav jennifer jessica jiri jirina john josef joseph jozef julia kamil karel karolina kate katerina kevin kristyna lada ladislav laura lenka libor linda lucas lucie lukas marek maria marie mark '
  + 'marketa martin martina mary matej matyas matthew max mia michael michaela michal milan milos miroslav monika natalie nikola nina nick noah oliver olivia ondrej oscar patrik paul pavel pavla petr petra peter radek radka richard robert roman '
  + 'sam samuel sarah simona sophie stanislav stefan stepan steven susan tereza thomas tim tom tomas vaclav vera veronika viktor vladimir vojtech william zdenek zuzana').split(' '))

/** Writes a word without accents, in lower case, as the lists of names have it. */
function plain(word: string): string {
  return word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** Patterns whose find is certain, or is checked by a rule of its own. */
const PATTERNS: readonly { kind: Kind, pattern: RegExp, holds?: (value: string) => boolean }[] = [
  // Keys and tokens with the prefixes their makers give them, and long random strings after a word such as "password".
  { kind: 'secret', pattern: /\b(?:sk|pk|rk|ghp|gho|xoxb|xoxp|nvapi|AKIA|AIza)[-\w]{12,}/g },
  { kind: 'secret', pattern: /(?<=\b(?:password|passwd|heslo|token|api key|api klíč)(?: is| je)?[:=]? ?)[^\s,;]{6,}/gi, holds: value => /\d/.test(value) },
  // The parts are as long as an address allows and start where a word does, so a very long word costs no time.
  { kind: 'email', pattern: /(?<![\w.+-])[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63}){1,8}/g },
  { kind: 'iban', pattern: /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?\b/g, holds: isIban },
  { kind: 'card', pattern: /\b\d(?:[ -]?\d){12,18}\b/g, holds: isCardNumber },
  { kind: 'birthNumber', pattern: /\b\d{6}\/?\d{4}\b/g, holds: isBirthNumber },
  // One eight-digit number in eleven passes the check by luck, so a company number must also be called one.
  { kind: 'companyId', pattern: /(?<=\b(?:IČO?|DIČ|company (?:number|id)|VAT(?: number)?)[^\d\n]{0,12})\d{8}\b|\bCZ\d{8}\b/giu, holds: isCompanyId },
  { kind: 'phone', pattern: /(?<![\d/-])(?:\+|00)\d{1,3}(?:[ -]?\d{2,4}){2,4}(?![\d/-])/g, holds: value => digitsOf(value).length >= 9 },
  { kind: 'phone', pattern: /(?<![\d/+-])[2-7]\d{2}[ -]\d{3}[ -]\d{3}(?![\d/-])/g },
  { kind: 'ip', pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, holds: value => value.split('.').every(part => Number(part) <= 255) },
  // A street with its number, then a postal code and a town: "Dlouhá 12, 110 00 Praha 1".
  { kind: 'address', pattern: /(?<!\p{L})\p{Lu}[\p{L}.]{1,30}(?: [\p{L}.]{1,30}){0,2} \d{1,4}(?:\/\d{1,4})?[a-c]?, ?\d{3} ?\d{2} \p{Lu}\p{L}+(?: \d{1,2})?/gu },
  { kind: 'address', pattern: /\b\d{1,4} \p{Lu}\p{L}+(?: \p{Lu}\p{L}+)? (?:(?:Street|Road|Avenue|Lane|Drive)\b|(?:St|Rd|Ave)\b\.?)/gu },
]

/** Titles and greetings: the capitalised words right after one are a person's name, and the title itself is not. */
const TITLES = new Set('mr mrs ms miss dr prof ing mgr bc judr mudr pan pani pana panu pane dear hi hello'.split(' '))

/** Words after which somebody names themselves or signs, in the text just before a name. */
const INTRODUCES = /(?:my name is|i am|i'm|this is|jmenuji se|jsem|signed|regards|sincerely|thanks|pozdravem|d[ěi]kuji|díky)[,.:]?\s+$/iu

/** The title or greeting that ends a text, in lower case and without its full stop, such as "paní " or "Dr. ". */
function lastWordOf(text: string): string {
  return plain(/(\p{L}+)\.? $/u.exec(text)?.[1] ?? '')
}

/** Lists the runs of capitalised words in a text, each with where it starts. A full stop ends a run, unless it belongs to a title such as "Dr.". */
function capitalisedRuns(text: string): { index: number, run: string }[] {
  const runs: { index: number, run: string }[] = []
  for (const match of text.matchAll(/\p{Lu}\p{Ll}+(?:\.? \p{Lu}\p{Ll}+|-\p{Lu}\p{Ll}+){0,3}/gu)) {
    let from = 0
    for (const stop of match[0].matchAll(/\. /g)) {
      if (TITLES.has(lastWordOf(match[0].slice(0, stop.index + 2)))) continue
      runs.push({ index: match.index + from, run: match[0].slice(from, stop.index) })
      from = stop.index + 2
    }
    runs.push({ index: match.index + from, run: match[0].slice(from) })
  }
  return runs
}

/** Finds people: a known first name with what follows it, or the capitalised words after a title, a greeting or a signature. */
function findNames(text: string): Find[] {
  const finds: Find[] = []
  for (const { index, run } of capitalisedRuns(text)) {
    const words = [...run.matchAll(/[\p{L}-]+/gu)]
    const before = text.slice(Math.max(0, index - 24), index)
    const title = words.findLastIndex(word => TITLES.has(plain(word[0])))
    const known = words.findIndex(word => FIRST_NAMES.has(plain(word[0])))
    const introduced = title !== -1 || TITLES.has(lastWordOf(before)) || INTRODUCES.test(before)
    // "Dear Mrs Whitfield" is one run of capitals: the name starts after the last title in it, or at the first name.
    const first = title !== -1 ? words[title + 1] : introduced ? words[0] : words[known]
    if (!first) continue
    finds.push({ kind: 'name', start: index + first.index, end: index + run.length, value: run.slice(first.index) })
  }
  return finds
}

/** Finds the personal data in a text, from its start to its end, none of it overlapping. */
export function findPersonalData(text: string): Find[] {
  const all: Find[] = findNames(text)
  for (const { kind, pattern, holds } of PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const value = match[0]
      if (!holds || holds(value)) all.push({ kind, start: match.index, end: match.index + value.length, value })
    }
  }
  // The surer kind wins where two finds overlap, then the longer one.
  all.sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || (b.end - b.start) - (a.end - a.start))
  const kept: Find[] = []
  for (const find of all) {
    if (!kept.some(other => find.start < other.end && other.start < find.end)) kept.push(find)
  }
  return kept.sort((a, b) => a.start - b.start)
}

/** Gives each find its stand-in, such as [NAME_1]. The same value always gets the same one, so the text still makes sense. */
export function tagsOf(finds: readonly Find[]): string[] {
  const given = new Map<string, string>()
  const count = new Map<Kind, number>()
  return finds.map((find) => {
    const known = given.get(`${find.kind}:${find.value}`)
    if (known) return known
    const number = (count.get(find.kind) ?? 0) + 1
    const tag = `[${TAGS[find.kind]}_${number}]`
    count.set(find.kind, number)
    given.set(`${find.kind}:${find.value}`, tag)
    return tag
  })
}

/** Replaces each find with its stand-in, and keeps the key that turns the stand-ins back. */
export function mask(text: string, finds: readonly Find[]): Masked {
  const tags = tagsOf(finds)
  const key = new Map<string, string>()
  let masked = ''
  let read = 0
  for (const [at, find] of finds.entries()) {
    key.set(tags[at]!, find.value)
    masked += text.slice(read, find.start) + tags[at]!
    read = find.end
  }
  return { text: masked + text.slice(read), key }
}

/** A stand-in as a person reads it: "[IP_ADDRESS_1]" is "ip address 1". */
export function plainTag(tag: string): string {
  return tag.slice(1, -1).replaceAll('_', ' ').toLowerCase()
}

/** Puts the real values back into a text that uses the stand-ins, such as an AI's answer. */
export function restore(text: string, key: ReadonlyMap<string, string>): string {
  return text.replace(/\[[A-Z_]+_\d+\]/g, tag => key.get(tag) ?? tag)
}

/** How the filter does on texts whose personal data is marked: what it found, what it missed, and what it took by mistake. */
export interface Score {
  marked: number
  found: number
  mistaken: number
  missed: Find[]
}

/** Reads a text with its personal data marked as `{{kind|value}}`. */
export function readMarked(marked: string): { text: string, truth: Find[] } {
  const truth: Find[] = []
  let text = ''
  let read = 0
  for (const match of marked.matchAll(/\{\{(\w+)\|([^}]+)\}\}/g)) {
    text += marked.slice(read, match.index)
    truth.push({ kind: match[1] as Kind, start: text.length, end: text.length + match[2]!.length, value: match[2]! })
    text += match[2]!
    read = match.index + match[0].length
  }
  return { text: text + marked.slice(read), truth }
}

/** Measures the filter on marked texts: a find counts when it covers the marked piece and names its kind. */
export function scoreOn(texts: readonly string[]): Score {
  const score: Score = { marked: 0, found: 0, mistaken: 0, missed: [] }
  for (const marked of texts) {
    const { text, truth } = readMarked(marked)
    const finds = findPersonalData(text)
    for (const piece of truth) {
      score.marked += 1
      if (finds.some(find => find.kind === piece.kind && find.start <= piece.start && find.end >= piece.end)) score.found += 1
      else score.missed.push(piece)
    }
    score.mistaken += finds.filter(find => !truth.some(piece => find.start < piece.end && piece.start < find.end)).length
  }
  return score
}
