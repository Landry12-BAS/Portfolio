// English text of LB-14's demo, the Text Trainer: the training, the 80 sentences it is tested on, a sentence to try
// with the words that tipped it, and the visitor's own lessons. The Czech text is in lb-14.cs.ts and must have
// exactly these keys. Plain text: no markup, no @ or |.
const lb14 = {
  train: {
    title: 'Train it',
    text: 'The model reads {sentences} sentences, {passes} times over. After each pass it sits the test: one square is one sentence it has never read.',
    start: 'Train from nothing',
    running: 'Pass {pass} of {passes}',
    chart: 'How wrong the model was after each pass over the sentences',
    first: 'first pass',
    last: 'pass {passes}',
    score: '{right} of {total} right',
    seconds: 'Trained in {seconds} s in this browser.',
  },
  test: {
    title: 'The test, project by project',
    row: '{name}: {right} of {total} right',
    key: 'Filled: right. Empty: wrong.',
  },
  ask: {
    title: 'Ask it',
    label: 'Describe a job in English or Czech',
    placeholder: 'Our van drives too far every morning',
    opening: 'Our van drives too far every morning',
    best: 'This sounds like the {name}.',
    unsure: 'No project stands out. The closest is the {name}.',
    empty: 'Type a few words.',
    words: 'The thicker the line under a word, the more it spoke for that project.',
  },
  teach: {
    title: 'Teach it',
    text: 'Think it is wrong? Say which project the sentence above belongs to, and train again.',
    label: 'It belongs to',
    add: 'Add as a lesson',
    list: 'Your lessons',
    none: 'No lessons yet.',
    remove: 'Forget “{text}”',
    again: 'Train again with your lessons',
    full: 'Forty lessons is the most it takes.',
  },
  wrong: {
    title: 'What it still gets wrong',
    none: 'Nothing. Try teaching it something harder.',
    said: 'It said {guess}, the answer is {truth}.',
  },
}

/** The shape the Czech LB-14 text must have. */
export type Lb14Messages = typeof lb14

export default lb14
