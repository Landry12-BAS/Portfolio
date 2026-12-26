// English text of LB-15's demo, the Feedback Trainer: the pairs, the model's sealed guess, what it has learned and how
// it would now answer. The Czech text is in lb-15.cs.ts and must have exactly these keys. Plain text: no markup,
// no @ or |.
const lb15 = {
  choose: {
    title: 'Which answer is better?',
    progress: 'Choice {at} of {all}',
    question: 'Somebody asks',
    pick: 'This one',
    sealed: 'The model has made its guess. Choose, and you will see it.',
    early: 'After three choices the model starts guessing yours.',
    right: 'You chose what the model guessed. It was {sure} % sure.',
    wrong: 'The model guessed the other one, {sure} % sure. It just learned from that.',
    record: 'Guessed right: {right} of {asked}',
    done: 'That was the last pair. Your model is trained.',
    undo: 'Take back the last choice',
    restart: 'Start again',
  },
  people: {
    label: 'Or let somebody else choose all fourteen',
    careful: 'Somebody careful',
    hurried: 'Somebody in a hurry',
    chatty: 'Somebody lonely',
  },
  learned: {
    title: 'What you are teaching it',
    empty: 'Nothing yet: every answer is worth the same.',
    punished: 'less of this',
    rewarded: 'more of this',
    row: '{trait}: {value}',
    text: 'These six numbers are the whole model.',
  },
  warn: {
    guess: 'Careful: you are rewarding confident guesses. An AI trained on this would make things up.',
    long: 'Careful: you are rewarding length. An AI trained on this would ramble.',
  },
  result: {
    title: 'How it would answer now',
    text: 'It has never seen this question. It puts the five answers in the order you would, and moves them with every choice you make.',
    first: 'It would say this',
  },
}

/** The shape the Czech LB-15 text must have. */
export type Lb15Messages = typeof lb15

export default lb15
