// English text of LB-16's demo, the Sketch Trainer: drawing, teaching a new symbol, training and the inside of the
// network. The Czech text is in lb-16.cs.ts and must have exactly these keys. Plain text: no markup, no @ or |.
const lb16 = {
  draw: {
    title: 'Draw something',
    pad: 'Drawing area',
    hint: 'Draw a circle, a square, a triangle, a cross or a wave',
    example: 'Draw one for me',
    clear: 'Clear',
    waiting: 'The network is learning from its {drawings} starter drawings…',
    ready: 'Draw, and it makes up its mind while you do.',
    says: 'It says {name}.',
    unsure: 'It is not sure. The closest is {name}.',
    seen: 'What it sees: your drawing on 16 by 16 squares',
  },
  teach: {
    title: 'Teach it',
    text: 'Say what the drawing is and it becomes a lesson. For a new symbol, name it first and draw it about five times.',
    save: 'This drawing is a…',
    name: 'Name of a new symbol',
    placeholder: 'star',
    add: 'Add symbol',
    full: 'Eight kinds is the most it learns.',
    taken: 'It already knows one with that name.',
    lessons: 'Your lessons',
    none: 'No lessons yet. Draw something first.',
    remove: 'Forget this {name}',
    train: 'Train again with your lessons',
    running: 'Pass {pass} of {passes}',
    chart: 'How wrong the network was after each pass over its drawings',
    trained: 'Trained on {drawings} drawings in {seconds} s.',
    untaught: 'It has not been trained on “{name}” yet.',
  },
  inside: {
    title: 'Look inside',
    text: 'Each tile is one of the 24 hidden units. Dark squares make it answer more strongly, coloured ones less. While you draw, the units that answer are framed.',
    label: 'Hidden unit {unit}',
  },
}

/** The shape the Czech LB-16 text must have. */
export type Lb16Messages = typeof lb16

export default lb16
