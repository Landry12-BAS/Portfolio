// Czech text of LB-13's demo, the Privacy Filter (lb-13.en.ts has the English). `satisfies` makes TypeScript refuse a
// missing or extra key. Typesetting for Czech is applied once to the whole language in ../cs.ts.
import type { Lb13Messages } from './lb-13.en'

const lb13 = {
  samples: {
    label: 'Začněte ukázkou',
    message: 'Zpráva od zákaznice',
    note: 'Poznámka z hovoru',
    log: 'Záznam ze serveru',
    clean: 'Nic osobního',
  },
  text: {
    title: 'Váš text',
    label: 'Text k vyčištění, než ho uvidí AI',
    placeholder: 'Vložte text v češtině nebo angličtině.',
    clear: 'Smazat',
    count: 'Znaků: {count} z {most}',
  },
  safe: {
    title: 'Co smí vidět AI',
    empty: 'Bezpečná verze se tu objeví při psaní.',
    none: 'Nic osobního se nenašlo. Přesto si text jednou přečtěte sami, filtr může něco přehlédnout.',
    hint: 'Kliknutím na značku ji AI ukážete, dalším kliknutím znovu skryjete.',
    hide: '{value}: AI to uvidí. Skrýt.',
    show: '{tag}: skryté. Ukázat AI.',
    copy: 'Zkopírovat bezpečný text',
    copied: 'Zkopírováno',
    failed: 'Prohlížeč kopírování odmítl. Text označte a zkopírujte ručně.',
  },
  found: {
    title: 'Co se našlo',
    none: 'Zatím nic.',
    kinds: {
      secret: 'Hesla a klíče',
      email: 'E-mailové adresy',
      iban: 'Bankovní účty',
      card: 'Čísla karet',
      birthNumber: 'Rodná čísla',
      companyId: 'Čísla firem',
      phone: 'Telefonní čísla',
      ip: 'Síťové adresy',
      address: 'Adresy',
      name: 'Jména',
    },
  },
  answer: {
    title: 'Odpověď se skutečnými jmény',
    label: 'Odpověď od AI',
    placeholder: 'Sem vložte odpověď od AI. Štítky se promění zpět ve skutečné údaje.',
    example: 'Zkusit ukázkovou odpověď',
    text: 'Děkujeme za zprávu. Zaznamenali jsme si {tags} a ozveme se do dvou pracovních dnů.',
    result: 'Co odešlete',
    empty: 'Tady se objeví odpověď s vrácenými údaji.',
  },
  measured: {
    title: 'Jak je dobrý?',
    text: 'Textů, které nikdy neviděl, bylo {texts}. Z osobních údajů v nich našel {found} z {marked} a nic neskryl omylem. Přehlédl jen jména. Tuhle zkoušku právě zopakoval ve vašem prohlížeči.',
  },
} satisfies Lb13Messages

export default lb13
