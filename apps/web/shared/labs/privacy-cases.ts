// The labelled texts the Privacy Filter is measured on, in English and Czech. Each piece of personal data is
// marked as {{kind|value}}. Every person, number and address is made up; the card, account and company numbers
// pass their check digits, as real ones do. Some texts hold numbers that only look personal (an order, a
// tracking number, a wrong check digit): those must be left alone.

/** The texts the filter was developed on, with their personal data marked. */
export const PRIVACY_CASES: readonly string[] = [
  'Hi, my name is {{name|Peter Novak}} and my parcel never arrived. Call me on {{phone|+420 602 114 385}}.',
  'Please refund the order to {{iban|CZ65 0800 0000 1920 0014 5399}} and confirm to {{email|jana.k@post.example}}.',
  'Order 4471902263 was shipped on 2026-10-04 with tracking number 8820147733.',
  'Dear Mrs {{name|Whitfield}}, your appointment is on Thursday at 14:30.',
  'The card {{card|4539 1488 0343 6467}} was charged twice, says {{name|Oliver Reed}}.',
  'My card number is 4539 1488 0343 6468, is that right?',
  'Server {{ip|192.168.14.7}} rejected the login of {{email|admin@firma.example}}.',
  'Here is the key: {{secret|sk-test_4fQ9zT81mKwLx0Pa}}. Please do not share it.',
  'Invoice from ACME s.r.o., company number {{companyId|27082440}}, total 12 840 CZK.',
  'We met {{name|Sarah Lindqvist}} and {{name|Tom Akande}} in Berlin last spring.',
  'Deliver it to {{address|14 Maple Street}} before noon, attention {{name|Hannah}}.',
  'The meeting is in room 204, building 7, on 12 March 2026.',
  'Our turnover grew from 3 200 000 to 4 100 000 crowns in 2025.',
  'Contact Dr {{name|Okafor}} at {{phone|+44 7700 900 123}} for the results.',
  'I am {{name|Emma Clarke}}, born on 4 May 1990, and I want to close my account.',
  'Version 10.4.2 fixes the crash; version 10.4.1 did not.',
  'Transfer 500 EUR to {{iban|DE89370400440532013000}} by Friday.',
  'password: {{secret|Kava2026heslo}} and then restart the router',
  'Regards,\n{{name|Lucas Meyer}}\nHead of Sales, {{phone|+49 151 2345 6789}}',
  'Paris Hilton Hotel is fully booked in July.',
  'Dobrý den, jmenuji se {{name|Karel Dvořák}} a chci reklamovat mlýnek. Telefon {{phone|777 204 519}}.',
  'Rodné číslo pacienta je {{birthNumber|855214/1004}}, adresa {{address|Dlouhá 12, 110 00 Praha 1}}.',
  'Prosím o fakturu na IČO {{companyId|25596641}}, e-mail {{email|ucto@dodavatel.example}}.',
  'Objednávka 20261004 byla odeslána ve středu.',
  'Volala paní {{name|Horáková}}, že jí nefunguje přihlášení.',
  'Smlouvu podepsal {{name|Tomáš Beneš}} dne 3. 10. 2026 v Brně.',
  'S pozdravem {{name|Jitka Malá}}, vedoucí prodejny, {{phone|+420 541 220 118}}',
  'Číslo účtu {{iban|CZ94 5500 0000 0010 1103 8930}} patří firmě, ne mně.',
  'Schůzka s klientem je v pondělí v 9:00, zasedačka 3.',
  'Pošlete to na {{address|Květná 84/3, 602 00 Brno}}, zvonek {{name|Procházka}}.',
  'Heslo je {{secret|Zima-2026-x9}}, změňte si ho prosím.',
  'Pan {{name|Říha}} platil kartou {{card|5425 2334 3010 9903}}.',
  'Rodné číslo 855214/1005 je napsané špatně.',
  'Kontakt: {{name|Veronika Šťastná}}, {{email|v.stastna@skola.example}}, {{phone|+420 733 901 266}}',
]

/**
 * A second set, written after the filter was finished and never used to change it: the score the page states is
 * measured on these alone. They hold the same mix, with names and phrasings the first set does not have.
 */
export const PRIVACY_HELD_BACK: readonly string[] = [
  'Good morning, this is {{name|Rachel Adeyemi}} from the third floor, my badge stopped working.',
  'Could you send the contract to {{email|m.hoffmann@kanzlei.example}} by tonight?',
  'My new number is {{phone|+420 725 330 918}}, the old one no longer works.',
  'Refund to card {{card|5108 9458 0730 2159}} please, thank you.',
  'The parcel weighs 12 480 grams and costs 1 290 CZK to send.',
  'Our supplier is Nordwind GmbH in Hamburg, not the one in Bremen.',
  '{{name|Daniel}} said he would bring the keys, but {{name|Yusuf}} has them.',
  'Ship to {{address|221 Baker Street}}, second floor.',
  'The API key is {{secret|ghp_9sKx2LmQ7vRt4WcZ8bNd}}, it expires in May.',
  'Pay the rent to {{iban|CZ11 2010 0000 0028 0123 4567}} on the first.',
  'Flight OK 754 leaves at 07:25 from gate 34.',
  'Mr. {{name|Kowalczyk}} asked twice about invoice 2026-0418.',
  'Yours sincerely,\nProf. {{name|Ingrid Solheim}}',
  'I spoke to Maple Leaf Bakery about the bread.',
  'The database at {{ip|10.20.30.44}} is slow since Monday.',
  'Dobré odpoledne, tady {{name|Eliška Benešová}}, volám kvůli reklamaci.',
  'Narozena je pod číslem {{birthNumber|910624/2002}}, prosím ověřte pojištění.',
  'Fakturační údaje: IČO {{companyId|24681351}}, Praha.',
  'Zavolejte prosím na {{phone|608 415 227}} po páté hodině.',
  'Pošlete peníze na {{iban|SK2411000000002612345678}}, děkuji.',
  'Paní {{name|Součková}} bydlí na adrese {{address|Nádražní 7, 301 00 Plzeň}}.',
  'Zákaznické číslo 48120966 najdete na smlouvě.',
  'Nový kolega se jmenuje {{name|Radim Vlček}} a nastupuje v pondělí.',
  'Děkuji, {{name|Alžběta Horová}}',
  'Dvacet kusů po 349 Kč, celkem 6 980 Kč.',
  'Vedoucí {{name|Hrubešová}} schválila dovolenou.',
]
