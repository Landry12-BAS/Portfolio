// Czech interface text (čeština), the site's second language. `satisfies Messages`
// makes TypeScript refuse a missing or extra key, so the two languages can't drift.
// Datasheet content lives in shared/data/systems.cs.ts.
//
// vue-i18n reads { } as placeholders and @ and | as syntax, so plain text avoids them.
import { vlnaDeep } from '#shared/typography'
import kit from './boards/kit.cs'
import lb01 from './boards/lb-01.cs'
import lb02 from './boards/lb-02.cs'
import lb05 from './boards/lb-05.cs'
import lb08 from './boards/lb-08.cs'
import lb03 from './boards/lb-03.cs'
import lb04 from './boards/lb-04.cs'
import lb06 from './boards/lb-06.cs'
import lb07 from './boards/lb-07.cs'
import lb09 from './boards/lb-09.cs'
import lb10 from './boards/lb-10.cs'
import lb11 from './boards/lb-11.cs'
import lb12 from './boards/lb-12.cs'
import lb13 from './boards/lb-13.cs'
import lb14 from './boards/lb-14.cs'
import lb15 from './boards/lb-15.cs'
import lb16 from './boards/lb-16.cs'
import type { Messages } from './en'

const cs = {
  site: {
    description: 'Deset funkčních systémů, které vytvořil Tchiwa Kibolou Bodjona, full-stack a AI vývojář: agenti s vlastním backendem, nástroje na běžné problémy přímo v prohlížeči a modely, které si sami natrénujete.',
    skip: 'Přejít na obsah',
  },
  toolbar: {
    closeMenu: 'Zavřít nabídku',
    menu: 'Nabídka',
    work: 'Práce',
    lab: 'Laboratoř',
    about: 'O mně',
    contact: 'Kontakt',
    sections: 'Oddíly',
    language: 'Jazyk',
    theme: {
      group: 'Motiv',
      light: 'Světlý motiv',
      dark: 'Tmavý motiv',
      system: 'Auto',
    },
  },
  footer: {
    projects: 'Všechny projekty',
    note: 'Serverové projekty pracují pro Basalt & Bean Coffee Co., referenční firmu platformy, a všechna dema běží na ukázkových datech.',
    github: 'Kód na GitHubu',
  },
  home: {
    title: 'Full-stack a AI vývojář',
    heading: 'Stavím celé produkty.',
    lede: 'Od rozhraní a API až po funkce s AI a nasazení.',
    toLab: 'Prohlédnout laboratoř',
    featured: {
      text: 'AI agenti zjistí příčinu simulovaného výpadku a navrhnou opravu, kterou schvaluje člověk.',
      run: 'Spustit demo',
      how: 'Jak to funguje',
      simulation: 'Simulace',
      chart: 'Podíl neúspěšných požadavků',
      fault: 'Poskytovatel plateb zpomalí',
      alert: 'Spustí se poplach',
      failing: 'neúspěšných požadavků: {value} %',
      diagnosed: 'Agenti určí pravděpodobnou příčinu',
      sure: 'jistota {share} %',
      approved: 'Člověk schválí opravu',
      fix: 'Platby převezme záložní poskytovatel',
      recovered: 'Zpátky v normálu',
    },
    lab: {
      title: 'Vývojářská laboratoř',
      text: 'Další tři systémy, které si můžete rovnou vyzkoušet. Bez účtu.',
      support: 'Pošlete dotaz na podporu a pak schvalte nebo upravte navrženou odpověď.',
      analyst: 'Zeptejte se na dva miliony objednávek a přečtěte si SQL, ze kterého odpověď vznikla.',
      evaluation: 'Změňte produkční prompt a podívejte se, které testovací případy ještě projdou.',
      all: 'Zobrazit všech deset projektů',
    },
    about: {
      title: 'O mně',
      text: 'Dělám na celém produktu: na rozhraní, na API za ním, na databázi, na testech i na serveru, kde to všechno běží. Stejně vznikl i tento web a jeho kód je veřejný.',
      stack: 'Co jsem tu použil',
      front: 'Frontend',
      frontValue: 'Nuxt a Vue, Pinia, TypeScript v přísném režimu',
      back: 'Backend',
      backValue: 'Django, Flask, Node, PostgreSQL, Redis a DuckDB',
      ai: 'Umělá inteligence',
      aiValue: 'Jedna brána před službami Groq, Workers AI a OpenRouter a k tomu modely napsané od nuly',
      run: 'Provoz',
      runValue: 'Docker, Caddy, Cloudflare Tunnel, GitHub Actions, jeden server Arm a Vercel',
      proof: 'Testování',
      proofValue: 'Jednotkové, integrační, prohlížečové testy a testy přístupnosti při každé změně',
      github: 'Přečíst si kód na GitHubu',
    },
    contact: {
      title: 'Kontakt',
      text: 'Beru projekty na dálku i technickou spolupráci. Nejlépe mě zastihnete na GitHubu.',
      action: 'Najdete mě na GitHubu',
    },
  },
  finder: {
    label: 'Co potřebujete vyřešit?',
    hint: 'Napište to vlastními slovy, česky nebo anglicky, a malý model najde správný projekt.',
    placeholder: 'dodávka jezdí zbytečně daleko',
    examples: 'Zkuste třeba',
    example: {
      refund: 'zákazník chce vrátit peníze',
      van: 'řidič jezdí zbytečné kilometry',
      stock: 'dojde nám zboží do pátku',
      drawing: 'poznat, co jsem nakreslil',
    },
    open: 'Otevřít: {name}',
    clear: 'Smazat',
    match: 'Nejlépe odpovídá: {name}, {share} %.',
    unsure: 'Na tohle nic jasně nevychází. Zkuste jiná slova, nebo si projděte všech deset projektů.',
    training: 'Model se právě trénuje ve vašem prohlížeči.',
    trained: 'Model za tímto polem se právě natrénoval ve vašem prohlížeči: {sentences} vět, {seconds} s, {right} z {total} neznámých vět správně.',
    how: 'Podívejte se, jak se učí',
  },
  projects: {
    title: 'Všechny projekty',
    heading: 'Všech deset projektů',
    lede: 'Nepotřebujete žádný účet a klidně je zkuste rozbít.',
    shelf: 'Deset projektů',
    chapters: {
      agents: {
        title: 'Systémy s AI',
        text: 'Čtyři projekty, za kterými běží server. Ukázky jsou zaznamenané ze skutečných běhů.',
      },
      everyday: {
        title: 'Nástroje na každý den',
        text: 'Tři projekty bez serveru. Co napíšete, zůstane ve vašem prohlížeči.',
      },
      training: {
        title: 'Trénování modelů',
        text: 'Tři malé modely, které se učí před vašima očima, i s chybami.',
      },
    },
  },
  stage: {
    open: 'Otevřít demo',
    more: 'Jak to funguje',
    openNamed: 'Otevřít demo: {name}',
    moreNamed: 'Jak funguje {name}',
    recorded: 'Zaznamenáno {date}',
    support: {
      ticket: '{name} píše',
      reply: 'Návrh odpovědi, který čeká, až ho odešle člověk',
      source: 'Pravidlo, o které se opírá',
      time: '{seconds} sekundy od zprávy k návrhu',
    },
    analyst: {
      question: 'Někdo se zeptá',
      answer: 'Odpověď za {seconds} sekundy',
      month: '{month}: {value} milionu Kč',
      million: '{value} milionu Kč',
      chart: 'Tržby po měsících v milionech Kč',
      hint: 'Ukažte na měsíc',
    },
    incident: {
      chart: 'Podíl neúspěšných požadavků, minutu po minutě',
      fault: 'Poskytovatel plateb zpomalí',
      alert: 'Poplach',
      approved: 'Člověk schválí opravu',
      recovered: 'Zpátky v normálu',
      cause: 'Na co agenti přišli',
      sure: 'jistota {share} %',
      reading: '{minute}. minuta: {value} % neúspěšných',
      minute: '{minute}. min',
    },
    evaluation: {
      removed: 'Jeden řádek odebraný z promptu',
      before: 'S tím řádkem',
      after: 'Bez něj',
      passed: 'Projde {passed} z {total} testovacích případů',
    },
    route: {
      listed: 'Podle seznamu',
      planned: 'Podle plánu',
      km: '{km} km',
      replay: 'Naplánovat znovu',
      saved: 'O {km} km méně, pro stejných {stops} zastávek',
      map: 'Mapa dnešního rozvozu: dodávky {vans}, zastávky {stops}',
      depot: 'Sklad',
    },
    forecast: {
      sold: 'Prodáno',
      ahead: 'Další čtyři týdny',
      check: 'Na čtyřech skrytých týdnech se pletla o {off} kusu denně. Opakování minulého týdne: {simple}.',
      chart: 'Denní prodeje a za nimi předpověď s rozpětím, do kterého se prodeje vejdou v osmi případech z deseti',
    },
    privacy: {
      real: 'Co jste napsali',
      masked: 'Co dostane umělá inteligence',
      show: 'Ukázat původní text',
      hide: 'Zase skrýt',
      found: 'Osobních údajů nalezeno přímo ve vašem prohlížeči: {count}',
    },
    trainer: {
      chart: 'Jak moc se model plete, průchod za průchodem',
      start: 'První průchod',
      end: 'Po {passes} průchodech',
      score: 'Správně {right} z {total} neznámých vět',
      waiting: 'Začne se trénovat, jakmile bude mít stránka chvíli klid.',
      missed: 'Tady se pořád plete',
      says: 'Tvrdí: {guess}. Správně je: {truth}.',
    },
    feedback: {
      ask: 'Která odpověď je lepší?',
      question: 'Někdo se ptá: „{question}“',
      picked: 'Právě jste odměnili: {traits}. Přesně takhle se trénují chatboti, jedna volba za druhou.',
      again: 'Další dvojice',
      nothing: 'kratší odpověď',
      choose: 'Vybrat tuhle odpověď',
      chosen: 'Vaše volba',
    },
    sketch: {
      draw: 'Nakreslete kruh, čtverec, trojúhelník, křížek nebo vlnu',
      clear: 'Smazat',
      example: 'Nakreslit za mě',
      canvas: 'Plocha na kreslení',
      waiting: 'Něco nakreslete a síť se rozhodne.',
      says: 'Vidí: {shape}, {share} %',
    },
  },
  shapes: {
    circle: 'kruh',
    square: 'čtverec',
    triangle: 'trojúhelník',
    cross: 'křížek',
    wave: 'vlna',
  },
  traits: {
    source: 'odkaz na zdroj',
    honest: 'přiznání, co neví',
    asks: 'otázku před odpovědí',
    warm: 'vřelý tón',
    guess: 'sebejistý odhad',
    long: 'delší odpověď',
  },
  lab: {
    bench: '{name}, demo',
    stays: 'Všechno na této stránce běží ve vašem prohlížeči. Nic, co zadáte, ho neopustí.',
  },
  datasheet: {
    readingMode: 'Režim čtení',
    technical: 'Technický',
    brief: 'Stručný',
    problem: 'Problém',
    tryIt: 'Co si můžete vyzkoušet',
    chain: 'Jak probíhá jeden běh',
    highlights: 'Rozhodnutí, která stojí za zmínku',
    limits: 'Limity',
    limit: 'Limit',
    value: 'Hodnota',
    stack: 'Z čeho je postavený',
    runsOn: 'Kde běží',
    openDemo: 'Otevřít demo',
    source: 'Přečíst si kód',
    inBrowser: 'Ve vašem prohlížeči',
    browserNote: 'Skutečný systém, který běží ve vašem prohlížeči.',
    next: 'Další projekt',
    all: 'Všech deset projektů',
    trail: 'Kde jste',
    format: {
      instant: 'pod 10 ms',
      ms: '{n} ms',
      s: '{n} s',
    },
    figure: {
      title: 'Čas na krok',
      caption: 'Ukázka {sample} podle záznamu: {steps} kroků za {seconds} s dne {date}. Délka každého sloupce je vztažena k nejdelšímu kroku.',
      legend: 'Druhy kroků',
      kinds: {
        model: 'Model',
        tool: 'Nástroj',
        retrieval: 'Vyhledávání',
        guard: 'Ochrana',
      },
    },
    measured: {
      title: 'Naměřeno na každé ukázce',
      sample: 'Ukázka',
      language: 'Jazyk',
      steps: 'Kroky',
      calls: 'Volání modelu',
      tokens: 'Tokeny na vstupu / výstupu',
      time: 'Čas',
      outcome: 'Výsledek',
      draft: 'Návrh čeká na schválení',
      escalated: 'Předáno člověku: {reason}',
      reasons: {
        injection: 'pokus o podvržení instrukcí',
      },
      languages: {
        en: 'angličtina',
        cs: 'čeština',
      },
      note: 'Naměřeno {date} na vývojovém stroji prostřednictvím brány a bezplatných tarifů poskytovatelů. Hodnoty živého běhu se liší podle vytížení poskytovatelů.',
      noteMixed: 'Naměřeno na vývojovém stroji prostřednictvím brány a bezplatných tarifů poskytovatelů, vždy v den uvedený u příslušného řádku. Hodnoty živého běhu se liší podle vytížení poskytovatelů.',
    },
  },
  boardPage: {
    title: '{name}, demo',
    back: 'O tomto projektu',
    missing: 'Tento projekt zatím nemá demo',
    missingText: 'Jeho stránka je otevřená a demo přibude, jakmile bude hotové.',
  },
  runs: {
    title: 'Záznam běhu {id}',
    heading: 'Záznam běhu',
    lede: 'Záznam jednoho běhu ze Scope: každý krok, volání nástroje a volání modelu včetně časování. Uchovávají se pouze metadata, nikdy obsah vstupu ani odpovědi, a záznam se po 24 hodinách smaže.',
    system: 'Projekt',
    runId: 'ID běhu',
    back: 'Všechny projekty',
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
    code: 'Chyba {code}',
    notFound: 'Na této adrese nic není',
    notFoundText: 'Stránka se možná přestěhovala, nebo projekt z webu odešel. Všech deset projektů najdete na úvodní stránce.',
    generic: 'Něco se pokazilo',
    genericText: 'Stránku se nepodařilo zobrazit. Zkuste ji načíst znovu, nebo se vraťte na úvodní stránku.',
    back: 'Zpět na úvodní stránku',
  },
} satisfies Messages

// Typeset for Czech: no line ends on a single-letter word such as "a" or "v".
export default vlnaDeep(cs)
