// The texts the Privacy Filter (LB-13) opens on, in both languages: a customer's message, a staff note, a line of a
// server's log and a text with nothing personal in it. They are data and not interface strings, because an address
// with an @ in it is a link to the message compiler. Every person, number and address is made up; account, card and
// company numbers carry right check digits, as real ones do.
import type { LocaleCode } from '../data/datasheets.ts'

/** The keys of the sample texts, in the order they are offered. */
export const PRIVACY_SAMPLE_KEYS = ['message', 'note', 'log', 'clean'] as const

/** One sample's key. */
export type PrivacySampleKey = typeof PRIVACY_SAMPLE_KEYS[number]

/** Every sample text, by language. */
export const PRIVACY_SAMPLES: Readonly<Record<LocaleCode, Readonly<Record<PrivacySampleKey, string>>>> = {
  en: {
    message: 'Hi, I’m Emma Clarke. My coffee order BB-1207 never came to 14 Maple Street. Please refund it to DE89 3704 0044 0532 0130 00 and write to emma.clarke@post.example.',
    note: 'Spoke to Mr Oliver Reed on +44 7700 900 123. His card 4539 1488 0343 6467 was charged twice for order 4471902263, on 4 October and again on 6 October. He would like one payment back.',
    log: '2026-10-04 08:12:07 login failed for tom.akande@roastery.example from 192.168.14.7\n2026-10-04 08:12:09 retry with password: Kava2026heslo\n2026-10-04 08:12:10 version 10.4.2 accepted, session 8820147733 opened',
    clean: 'We sold 412 bags of beans last week, 9 % more than the week before. The new grinder arrives on 12 March, and room 204 is free for the training on Thursday at 14:30.',
  },
  cs: {
    message: 'Dobrý den, jmenuji se Karel Dvořák. Moje objednávka BB-1207 nedorazila na adresu Dlouhá 12, 110 00 Praha 1. Peníze prosím vraťte na CZ65 0800 0000 1920 0014 5399 a napište mi na karel.dvorak@posta.example.',
    note: 'Volala paní Horáková z čísla +420 541 220 118. Její karta 5425 2334 3010 9903 byla za objednávku 4471902263 stržena dvakrát, 4. října a znovu 6. října. Chce jednu platbu zpět.',
    log: '2026-10-04 08:12:07 přihlášení selhalo: jana.k@prazirna.example z adresy 192.168.14.7\n2026-10-04 08:12:09 nový pokus, heslo: Zima2026x9\n2026-10-04 08:12:10 verze 10.4.2 přijata, relace 8820147733 otevřena',
    clean: 'Minulý týden jsme prodali 412 balení kávy, o 9 % víc než týden předtím. Nový mlýnek dorazí 12. března a zasedačka 204 je na školení volná ve čtvrtek ve 14:30.',
  },
}
