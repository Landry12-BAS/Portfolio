// English interface text, the site's default language. Every key here must exist in
// cs.ts too; TypeScript checks that. Datasheet content lives in shared/data instead.
//
// vue-i18n reads { } as placeholders and @ and | as syntax, so plain text avoids them.

import kit from './boards/kit.en'
import lb01 from './boards/lb-01.en'
import lb02 from './boards/lb-02.en'
import lb05 from './boards/lb-05.en'
import lb08 from './boards/lb-08.en'
import lb03 from './boards/lb-03.en'
import lb04 from './boards/lb-04.en'
import lb06 from './boards/lb-06.en'
import lb07 from './boards/lb-07.en'
import lb09 from './boards/lb-09.en'
import lb10 from './boards/lb-10.en'
import lb11 from './boards/lb-11.en'
import lb12 from './boards/lb-12.en'
import lb13 from './boards/lb-13.en'
import lb14 from './boards/lb-14.en'
import lb15 from './boards/lb-15.en'
import lb16 from './boards/lb-16.en'

const en = {
  site: {
    description: 'Ten working systems by Tchiwa Kibolou Bodjona, full-stack and AI engineer: agents with a back end, tools that solve everyday problems in your browser, and models you train yourself.',
    skip: 'Skip to content',
  },
  toolbar: {
    closeMenu: 'Close menu',
    menu: 'Menu',
    work: 'Work',
    lab: 'Lab',
    about: 'About',
    contact: 'Contact',
    sections: 'Sections',
    language: 'Language',
    theme: {
      group: 'Theme',
      light: 'Light theme',
      dark: 'Dark theme',
      system: 'Auto',
    },
  },
  footer: {
    projects: 'All projects',
    note: 'The server projects work for Basalt & Bean Coffee Co., the platform’s reference business, and every demo runs on demo data.',
    github: 'Code on GitHub',
  },
  home: {
    title: 'Full-stack & AI engineer',
    heading: 'I build the whole product.',
    lede: 'From the interface and API to the AI features and deployment.',
    toLab: 'Explore the lab',
    featured: {
      text: 'AI agents diagnose a simulated outage and propose a fix for human approval.',
      run: 'Run the demo',
      how: 'How it works',
      simulation: 'Simulation',
      chart: 'Share of failed requests',
      fault: 'The payment provider slows down',
      alert: 'An alert fires',
      failing: '{value} % of requests fail',
      diagnosed: 'The agents name the likely cause',
      sure: '{share} % sure',
      approved: 'A person approves the fix',
      fix: 'Payments move to a fallback provider',
      recovered: 'Back to normal',
    },
    lab: {
      title: 'Engineering Lab',
      text: 'Three more systems, open for you to try. No account needed.',
      support: 'Send a support ticket, then approve or edit the reply it drafts.',
      analyst: 'Ask a question about two million orders and read the SQL behind the answer.',
      evaluation: 'Change a production prompt and see which test cases still pass.',
      all: 'See all ten projects',
    },
    about: {
      title: 'About me',
      text: 'I work on the whole product: the interface, the API behind it, the database, the tests and the server it all runs on. This site was made the same way, and its code is public.',
      stack: 'What I used here',
      front: 'Front end',
      frontValue: 'Nuxt and Vue, Pinia, TypeScript in strict mode',
      back: 'Back end',
      backValue: 'Django, Flask, Node, PostgreSQL, Redis, DuckDB',
      ai: 'AI',
      aiValue: 'One gateway in front of Groq, Workers AI and OpenRouter, plus models written from scratch',
      run: 'Running it',
      runValue: 'Docker, Caddy, Cloudflare Tunnel, GitHub Actions, one Arm server and Vercel',
      proof: 'Tested',
      proofValue: 'Unit, integration, browser and accessibility tests on every change',
      github: 'Read the code on GitHub',
    },
    contact: {
      title: 'Contact',
      text: 'I take on remote projects and technical collaborations. The best way to reach me is on GitHub.',
      action: 'Find me on GitHub',
    },
  },
  finder: {
    label: 'What do you need done?',
    hint: 'Say it in your own words, in English or Czech, and a small model finds the project.',
    placeholder: 'our van drives too far',
    examples: 'Try one of these',
    example: {
      refund: 'a customer wants a refund',
      van: 'our van drives too far',
      stock: 'will we run out of beans',
      drawing: 'recognise my handwriting',
    },
    open: 'Open {name}',
    clear: 'Clear',
    match: 'Best match: {name}, {share} %.',
    unsure: 'Nothing stands out for that. Try other words, or look through all ten projects.',
    training: 'The model is training in your browser.',
    trained: 'The model behind that field trained in your browser just now: {sentences} sentences, {seconds} s, {right} of {total} unseen ones right.',
    how: 'Watch it learn',
  },
  projects: {
    title: 'All projects',
    heading: 'All ten projects',
    lede: 'You don’t need an account, and you are welcome to try to break them.',
    shelf: 'The ten projects',
    chapters: {
      agents: {
        title: 'AI systems',
        text: 'Four projects with a server behind them. What you see here was recorded from real runs.',
      },
      everyday: {
        title: 'Everyday tools',
        text: 'Three projects with no server. What you type stays in your browser.',
      },
      training: {
        title: 'Training a model',
        text: 'Three small models that learn while you watch, mistakes included.',
      },
    },
  },
  stage: {
    open: 'Open the demo',
    more: 'How it works',
    openNamed: 'Open the demo of {name}',
    moreNamed: 'How {name} works',
    recorded: 'Recorded {date}',
    support: {
      ticket: '{name} writes',
      reply: 'The draft, waiting for a person to send it',
      source: 'The rule it rests on',
      time: '{seconds} seconds from ticket to draft',
    },
    analyst: {
      question: 'Someone asks',
      answer: 'Answered in {seconds} seconds',
      month: '{month}: {value} million CZK',
      million: '{value} million CZK',
      chart: 'Revenue by month, in millions of CZK',
      hint: 'Point at a month',
    },
    incident: {
      chart: 'Share of failed requests, minute by minute',
      fault: 'The payment provider slows down',
      alert: 'Alert',
      approved: 'A person approves the fix',
      recovered: 'Back to normal',
      cause: 'What the agents worked out',
      sure: '{share} % sure',
      reading: 'Minute {minute}: {value} % failed',
      minute: 'min {minute}',
    },
    evaluation: {
      removed: 'One line taken out of a prompt',
      before: 'With the line',
      after: 'Without it',
      passed: '{passed} of {total} test cases pass',
    },
    route: {
      listed: 'As written down',
      planned: 'Planned',
      km: '{km} km',
      replay: 'Plan it again',
      saved: '{km} km shorter, for the same {stops} deliveries',
      map: 'Map of today’s rounds: {vans} vans, {stops} stops',
      depot: 'Depot',
    },
    forecast: {
      sold: 'Sold',
      ahead: 'Next four weeks',
      check: 'On four hidden weeks it was off by {off} a day. Repeating last week: {simple}.',
      chart: 'Daily sales, then the forecast with the range eight futures in ten fall in',
    },
    privacy: {
      real: 'What you wrote',
      masked: 'What the AI gets',
      show: 'Show the original',
      hide: 'Hide it again',
      found: '{count} pieces of personal data, found in your browser',
    },
    trainer: {
      chart: 'How wrong the model is, pass by pass',
      start: 'First pass',
      end: 'After {passes} passes',
      score: '{right} of {total} unseen sentences right',
      waiting: 'It trains as soon as this page is idle.',
      missed: 'One it still gets wrong',
      says: 'It says {guess}. The answer is {truth}.',
    },
    feedback: {
      ask: 'Which answer is better?',
      question: 'Someone asks: “{question}”',
      picked: 'You just rewarded: {traits}. That is how a chat assistant is trained, one choice at a time.',
      again: 'Next pair',
      nothing: 'a shorter answer',
      choose: 'Choose this answer',
      chosen: 'Your choice',
    },
    sketch: {
      draw: 'Draw a circle, a square, a triangle, a cross or a wave',
      clear: 'Clear',
      example: 'Draw one for me',
      canvas: 'Drawing area',
      waiting: 'Draw something and the network decides.',
      says: 'It sees: {shape}, {share} %',
    },
  },
  shapes: {
    circle: 'circle',
    square: 'square',
    triangle: 'triangle',
    cross: 'cross',
    wave: 'wave',
  },
  traits: {
    source: 'pointing to a source',
    honest: 'saying what it doesn’t know',
    asks: 'asking before answering',
    warm: 'a warm tone',
    guess: 'a confident guess',
    long: 'a longer answer',
  },
  lab: {
    bench: '{name}, the demo',
    stays: 'Everything on this page runs in your browser. Nothing you enter leaves it.',
  },
  datasheet: {
    readingMode: 'Reading mode',
    technical: 'Technical',
    brief: 'Brief',
    problem: 'The problem',
    tryIt: 'What you can try',
    chain: 'How a run goes',
    highlights: 'Decisions worth knowing',
    limits: 'Limits',
    limit: 'Limit',
    value: 'Value',
    stack: 'Built with',
    runsOn: 'Runs on',
    openDemo: 'Open the demo',
    source: 'Read the code',
    inBrowser: 'In your browser',
    browserNote: 'The real thing, running in your browser.',
    next: 'Next project',
    all: 'All ten projects',
    trail: 'You are here',
    format: {
      instant: 'under 10 ms',
      ms: '{n} ms',
      s: '{n} s',
    },
    figure: {
      title: 'Time per step',
      caption: 'The {sample} sample as recorded: {steps} steps in {seconds} s on {date}. Each bar is drawn against the longest step.',
      legend: 'Kinds of step',
      kinds: {
        model: 'Model',
        tool: 'Tool',
        retrieval: 'Retrieval',
        guard: 'Guard',
      },
    },
    measured: {
      title: 'Measured on every sample',
      sample: 'Sample',
      language: 'Language',
      steps: 'Steps',
      calls: 'Model calls',
      tokens: 'Tokens in / out',
      time: 'Time',
      outcome: 'Outcome',
      draft: 'Draft, awaiting approval',
      escalated: 'Handed to a person: {reason}',
      reasons: {
        injection: 'injection attempt',
      },
      languages: {
        en: 'English',
        cs: 'Czech',
      },
      note: 'Measured on {date} on a development machine, through the gateway and the providers\' free tiers. A live run\'s figures vary with the providers\' load.',
      noteMixed: 'Measured on a development machine, through the gateway and the providers\' free tiers, on the day each row states. A live run\'s figures vary with the providers\' load.',
    },
  },
  boardPage: {
    title: '{name}, demo',
    back: 'About this project',
    missing: 'This project has no demo yet',
    missingText: 'Its page is open, and the demo arrives when it is ready.',
  },
  runs: {
    title: 'Trace of run {id}',
    heading: 'Trace of a run',
    lede: 'The Scope\'s record of one run: every step, tool call and model call, with its timing. Only metadata is kept, never what was typed or answered, and a trace is deleted after 24 hours.',
    system: 'Project',
    runId: 'Run ID',
    back: 'All projects',
  },
  board: kit,
  lb01,
  lb02,
  lb05,
  lb08,
  lb03,
  lb04,
  lb06,
  lb07,
  lb09,
  lb10,
  lb11,
  lb12,
  lb13,
  lb14,
  lb15,
  lb16,
  error: {
    code: 'Error {code}',
    notFound: 'There is nothing at this address',
    notFoundText: 'The page may have moved, or the project may have left the site. All ten projects are on the home page.',
    generic: 'Something went wrong',
    genericText: 'The page could not be shown. Reload it, or go back to the home page.',
    back: 'Back to the home page',
  },
}

/** The shape every language's messages must have: exactly the English keys. */
export type Messages = typeof en

export default en
