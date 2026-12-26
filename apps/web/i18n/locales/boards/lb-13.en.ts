// English text of LB-13's demo, the Privacy Filter: the text, its safe version, and the AI's answer with the real
// values put back. The sample texts are in shared/labs/privacy-samples.ts, since an address with an @ is a link to
// the message compiler. The Czech text is in lb-13.cs.ts and must have exactly these keys.
const lb13 = {
  samples: {
    label: 'Start from a sample',
    message: 'A customer’s message',
    note: 'A note from a call',
    log: 'A server log',
    clean: 'Nothing personal in it',
  },
  text: {
    title: 'Your text',
    label: 'Text to clean before an AI sees it',
    placeholder: 'Paste a text in English or Czech.',
    clear: 'Clear',
    count: '{count} of {most} characters',
  },
  safe: {
    title: 'What the AI may see',
    empty: 'The safe version appears here as you type.',
    none: 'Nothing personal was found. Read it once yourself: a filter can miss things.',
    hint: 'Press a mark to let the AI see it, and again to hide it.',
    hide: '{value}: visible to the AI. Hide it.',
    show: '{tag}: hidden. Let the AI see it.',
    copy: 'Copy the safe text',
    copied: 'Copied',
    failed: 'The browser refused to copy. Select the text and copy it by hand.',
  },
  found: {
    title: 'What was found',
    none: 'Nothing yet.',
    kinds: {
      secret: 'Passwords and keys',
      email: 'E-mail addresses',
      iban: 'Bank accounts',
      card: 'Card numbers',
      birthNumber: 'Birth numbers',
      companyId: 'Company numbers',
      phone: 'Phone numbers',
      ip: 'Network addresses',
      address: 'Street addresses',
      name: 'Names',
    },
  },
  answer: {
    title: 'The answer, with the real names back',
    label: 'The AI’s answer',
    placeholder: 'Paste the AI’s answer here. The labels turn back into the real values.',
    example: 'Try an example answer',
    text: 'Thank you for your message. I have noted {tags} and will get back to you within two working days.',
    result: 'What you send',
    empty: 'The restored answer appears here.',
  },
  measured: {
    title: 'How good is it?',
    text: 'On {texts} texts it had never seen, it found {found} of {marked} pieces of personal data and hid nothing by mistake. What it missed were names. It just ran that test again in your browser.',
  },
}

/** The shape the Czech LB-13 text must have. */
export type Lb13Messages = typeof lb13

export default lb13
