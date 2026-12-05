import type { LogEntry } from './types';

/**
 * Gesprekslog 3 december 2026, entries 1–25.
 * Bron: het brainstormlog; alleen herschikt in items en open vragen, niets toegevoegd.
 */
export const logPart1: LogEntry[] = [
  {
    n: 1,
    title: 'Start van het gesprekslog',
    label: '',
    date: '2026-12-03',
    themes: ['proces', 'doelgroep', 'probleem'],
    items: [
      {
        status: 'besloten',
        text: 'Gebruiker wil alle relevante ideeën, besluiten, inzichten en open vragen op een aparte, later opvraagbare pagina vastleggen.',
      },
      {
        status: 'idee',
        text: 'Eerste concept: een gamificationplatform voor het opbouwen en onderhouden van een personal brand.',
      },
      {
        status: 'besloten',
        text: 'De primaire doelgroep is ondernemers en professionals.',
      },
    ],
    open: [
      {
        text: 'Welk probleem ervaren ondernemers en professionals het meest bij het opbouwen en onderhouden van hun personal brand?',
        followUp: {
          ref: 2,
          kind: 'beantwoord',
          note: 'Bevestigd zijn twee behoeften (opbouwen en kansen herkennen, daarna een duurzame gewoonte) en de drempel van zichtbaarheid.',
        },
      },
    ],
  },
  {
    n: 2,
    title: 'Probleem en motivatie',
    label: 'Bevestigd',
    themes: ['probleem', 'sociaal', 'doelgroep'],
    items: [
      {
        status: 'besloten',
        text: 'Twee behoeften: ontdekken hoe je een personal brand opbouwt en kansen herkent; daarna een duurzame gewoonte ontwikkelen om eraan te blijven werken.',
      },
      {
        status: 'besloten',
        text: 'Zichtbaarheid en jezelf profileren voelen voor veel mensen ongemakkelijk, nep, eng of buiten de comfortzone.',
      },
      {
        status: 'besloten',
        text: 'Gamification moet de mentale drempel verlagen en het proces leuker maken.',
      },
      {
        status: 'besloten',
        text: 'De initiatiefnemer is zelf gebruiker en wil eerst een tool voor zichzelf bouwen die later ook door anderen gebruikt kan worden.',
      },
      {
        status: 'besloten',
        text: 'Sociale accountability is een kernidee: in een kleine groep elkaar stimuleren en verantwoordelijk houden.',
      },
      {
        status: 'besloten',
        text: 'Eerste testgroep: twee personen, de initiatiefnemer en een bekende medeondernemer.',
      },
    ],
  },
  {
    n: 3,
    title: 'Hypothesen om te testen',
    label: 'Hypothesen',
    themes: ['missies', 'sociaal', 'beloning'],
    items: [
      {
        status: 'idee',
        text: 'Kleine, concrete uitdagingen maken beginnen makkelijker.',
      },
      {
        status: 'idee',
        text: 'Een buddy en wederzijdse check-ins vergroten consistentie.',
      },
      {
        status: 'idee',
        text: 'Vooruitgang belonen zonder onechte zelfpromotie te stimuleren.',
      },
    ],
  },
  {
    n: 4,
    title: 'Open ontwerpkeuze',
    label: 'Open',
    themes: ['missies', 'onboarding'],
    items: [],
    open: [
      {
        text: 'Welke eerste actie moet een gebruiker kunnen doen, zelfs als die nog niet durft te publiceren?',
        followUp: {
          ref: 5,
          kind: 'beantwoord',
          note: 'De eerste missie is bevestigd: onderzoeken op welke niche, welk vakgebied of welke expertise je je personal brand wilt bouwen.',
        },
      },
    ],
  },
  {
    n: 5,
    title: 'Eerste uitdaging',
    label: 'Bevestigd',
    themes: ['missies', 'sociaal'],
    items: [
      {
        status: 'besloten',
        text: 'De eerste missie is onderzoeken op welke niche, welk vakgebied of welke expertise iedere deelnemer zijn of haar personal brand wil bouwen.',
      },
      {
        status: 'besloten',
        text: 'Deelnemers kiezen individueel: dezelfde expertise mag, maar hoeft niet.',
      },
      {
        status: 'besloten',
        text: 'De groep stimuleert en houdt elkaar verantwoordelijk voor voortgang, zonder één gezamenlijke niche op te leggen of duplicaten te verbieden.',
      },
    ],
  },
  {
    n: 6,
    title: 'Mogelijke uitwerking eerste uitdaging',
    label: 'Voorstel, nog niet besloten',
    themes: ['missies', 'sociaal'],
    items: [
      {
        status: 'voorstel',
        text: 'Iedere deelnemer noteert drie mogelijke expertises, kiest er één om voorlopig te testen en deelt met de buddy waarom.',
      },
      {
        status: 'voorstel',
        text: 'De buddy stelt verhelderende vragen; er is geen verplichting dezelfde richting te kiezen.',
      },
    ],
  },
  {
    n: 7,
    title: 'Volgende vraag: niche ontdekken',
    label: 'Open',
    themes: ['missies', 'onboarding'],
    items: [],
    open: [
      {
        text: 'Moet het platform deelnemers via vragen helpen hun niche te ontdekken, of kiezen ze die zelfstandig?',
        followUp: {
          ref: 9,
          kind: 'deels',
          note: 'Als mogelijke richting mag AI actief helpen bij het ontdekken van expertise en niche; hoe dat precies werkt blijft open.',
        },
      },
    ],
  },
  {
    n: 8,
    title: 'Brainstormafspraak',
    label: 'Afspraak',
    date: '2026-12-03',
    themes: ['proces'],
    items: [
      {
        status: 'besloten',
        text: 'In deze fase eerst ideeën vrij verkennen en positief voortbouwen, zonder meteen technische keuzes, beperkingen of uitvoeringsdetails uit te werken.',
      },
    ],
  },
  {
    n: 9,
    title: 'AI als mogelijke begeleider',
    label: 'Mogelijke richting',
    themes: ['ai-coach', 'missies'],
    items: [
      {
        status: 'idee',
        text: 'AI mag actief helpen bij het ontdekken van iemands expertise en niche; dit is een mogelijke richting, geen uitgewerkt ontwerp.',
      },
    ],
    open: [
      {
        text: 'Hoe AI precies helpt bij het ontdekken van expertise en niche.',
        followUp: {
          ref: 10,
          kind: 'deels',
          note: 'Als brainstorm zijn twee routes genoemd die naast elkaar kunnen bestaan; een uitgewerkt ontwerp is er nog niet.',
        },
      },
    ],
  },
  {
    n: 10,
    title: 'AI-routes',
    label: 'Brainstorm',
    themes: ['ai-coach', 'missies'],
    items: [
      {
        status: 'idee',
        text: 'Route A: niche en expertise binnen het platform ontdekken met AI.',
      },
      {
        status: 'idee',
        text: 'Route B: een prompt gebruiken in een bestaande persoonlijke AI-agent met rijke gebruikerscontext; uitkomsten meenemen naar het platform.',
      },
      {
        status: 'idee',
        text: 'Beide routes kunnen naast elkaar bestaan.',
      },
    ],
  },
  {
    n: 11,
    title: 'Sociale gameplay',
    label: 'Bevestigd',
    date: '2026-12-03',
    themes: ['sociaal', 'missies'],
    items: [
      {
        status: 'besloten',
        text: 'Zowel individuele missies als gezamenlijke uitdagingen.',
      },
      {
        status: 'besloten',
        text: 'Een sociale laag met meldingen over activiteiten van andere deelnemers; voorbeeld: als iemand een LinkedIn-post heeft geschreven, ontvangt de ander een melding.',
      },
      {
        status: 'besloten',
        text: 'Eerste testdeelnemers heten Carsten en Benno; deze namen worden gebruikt in volgende brainstormvoorbeelden.',
      },
      {
        status: 'idee',
        text: 'Mogelijke uitbreiding, nog niet besloten: de buddy kan reageren, aanmoedigen of feedback geven.',
      },
      {
        status: 'idee',
        text: 'Mogelijke uitbreiding, nog niet besloten: gezamenlijke doelen en voortgang zichtbaar maken.',
      },
    ],
    open: [
      {
        text: 'Welke interactie moet een melding uitlokken: alleen informeren, feedback vragen, of een gezamenlijke uitdaging verder brengen?',
        followUp: {
          ref: 12,
          kind: 'deels',
          note: 'Een melding krijgt een concrete vervolgactie, zoals ‘Deel Benno’s post’; welke buddy-acties verplicht of optioneel zijn blijft open.',
        },
      },
    ],
  },
  {
    n: 12,
    title: 'Sociale flywheel',
    label: 'Verduidelijking',
    themes: ['sociaal'],
    items: [
      {
        status: 'besloten',
        text: 'Een buddy ontvangt niet alleen een melding, maar krijgt ook een concrete vervolgactie.',
      },
      {
        status: 'besloten',
        text: 'Bijvoorbeeld: Benno vinkt in de app af dat hij een LinkedIn-post of artikel heeft geschreven; Carsten krijgt een in-appmelding met een actie zoals ‘Deel Benno’s post’.',
      },
      {
        status: 'besloten',
        text: 'Dit werkt wederzijds.',
      },
      {
        status: 'besloten',
        text: 'Een directe LinkedIn-integratie is voor deze eerste flow niet noodzakelijk; handmatig afvinken kan het event activeren.',
      },
      {
        status: 'besloten',
        text: 'De buddy heeft een actieve rol in het versterken van elkaars bereik, niet noodzakelijk in het goedkeuren of beoordelen van content.',
      },
    ],
    open: [
      {
        text: 'Welke buddy-acties zijn verplicht en welke optioneel?',
        followUp: {
          ref: 13,
          kind: 'deels',
          note: 'Verplichte contentreviews en goedkeuring vallen af; welke overige buddy-acties verplicht zijn blijft open.',
        },
      },
    ],
    quote: 'Deel Benno’s post',
  },
  {
    n: 13,
    title: 'Geen verplichte peerreviews',
    label: 'Bevestigd',
    themes: ['sociaal', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'Doelgroep is ondernemers en professionals die personal branding nog aan het leren zijn.',
      },
      {
        status: 'besloten',
        text: 'Verplichte onderlinge contentreviews zijn te complex en onlogisch: deelnemers weten zelf mogelijk nog niet wat een goede post is en kunnen elkaar dus niet deskundig beoordelen.',
      },
      {
        status: 'besloten',
        text: 'De buddyrol focust op signaleren, aanmoedigen, delen en elkaar in beweging houden; geen verplichte goedkeuring of kwaliteitsbeoordeling.',
      },
      {
        status: 'idee',
        text: 'Eventuele inhoudelijke begeleiding kan door AI worden gegeven (idee, niet besloten).',
      },
    ],
  },
  {
    n: 14,
    title: 'Twee soorten missies en reeksen',
    label: 'Bevestigd',
    themes: ['missies', 'sociaal', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Persoonlijke missies: individuele opdrachten passend bij de eigen niche en voortgang. Voltooien kan een persoonlijke reeks (streak) opbouwen.',
      },
      {
        status: 'besloten',
        text: 'Teammissies: gezamenlijke opdrachten van Carsten en Benno, waaronder elkaar helpen met zichtbaarheid. Voltooien kan een teamreeks (streak) opbouwen.',
      },
      {
        status: 'besloten',
        text: 'Beide bestaan naast elkaar; team- en persoonlijke voortgang worden afzonderlijk bijgehouden.',
      },
    ],
    open: [
      {
        text: 'Precieze frequentie.',
      },
      {
        text: 'Regels voor het voortzetten of verbreken van een reeks.',
        followUp: {
          ref: 23,
          kind: 'deels',
          note: 'Niet uitgevoerde kans-alerts onderbreken geen streak; de overige reeksregels blijven open.',
        },
      },
      {
        text: 'Beloningen voor missies en reeksen.',
        followUp: {
          ref: 50,
          kind: 'deels',
          note: 'Actie-XP volgt uit vaste inspanningscategorieën; de exacte punten en grenzen, en beloningen voor reeksen, blijven open.',
        },
      },
    ],
  },
  {
    n: 15,
    title: 'Twee beloningsdimensies',
    label: 'Brainstorm',
    themes: ['beloning'],
    items: [
      {
        status: 'idee',
        text: 'Gebruiker stelt twee currencies voor: beloon zowel inspanning/consistentie als performance.',
      },
      {
        status: 'idee',
        text: 'Performance meten is waardevol, maar beginnende personal brands hebben weinig tractie.',
      },
      {
        status: 'idee',
        text: 'Lage performance mag daardoor niet betekenen dat gebruikers lang zonder beloning blijven en afhaken.',
      },
      {
        status: 'idee',
        text: 'Beloningen moeten regelmatig genoeg komen om motivatie en plezier te behouden.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel ter verkenning: actie-XP voor controleerbare stappen zoals niche kiezen, post schrijven/publiceren en buddy helpen; dit drijft levels en streaks.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel ter verkenning: impactpunten voor groei of effect, liefst relatief aan iemands eigen eerdere prestaties in plaats van absolute likes of bereik.',
      },
      {
        status: 'voorstel',
        text: 'Impactpunten geven extra erkenning maar blokkeren nooit basisprogressie.',
      },
      {
        status: 'voorstel',
        text: 'Eventueel microbeloningen voor vroege signalen, zoals eerste reactie of eerste profielbezoek.',
      },
    ],
    open: [
      {
        text: 'Moeten dit werkelijk twee currencies zijn, of één XP-systeem met een aparte impactmeter?',
      },
    ],
  },
  {
    n: 16,
    title: 'Leaderboard',
    label: 'Bevestigd',
    themes: ['leaderboard', 'sociaal'],
    items: [
      {
        status: 'besloten',
        text: 'De gebruiker wil expliciet een leaderboard: een gezonde competitieve component maakt gamification leuker en motiveert.',
      },
      {
        status: 'besloten',
        text: 'Het leaderboard bestaat naast persoonlijke ontwikkeling, teammissies en samenwerking.',
      },
    ],
    open: [
      {
        text: 'Waarop sorteert de ranglijst: actie-XP, impactpunten, een gecombineerde score of meerdere ranglijsten?',
        followUp: {
          ref: 18,
          kind: 'deels',
          note: 'Actie-XP en impactpunten staan als aparte kolommen in één teamleaderboard, zonder gecombineerde score; of er één sortering komt blijft open.',
        },
      },
      {
        text: 'Hoe wordt oneerlijke vergelijking tussen beginners en gevorderden voorkomen?',
        followUp: {
          ref: 28,
          kind: 'deels',
          note: 'Beginners en gevorderden verdienen vergelijkbare actie-XP bij vergelijkbare inspanning; de exacte formule blijft uit te werken.',
        },
      },
    ],
  },
  {
    n: 17,
    title: 'MVP-leaderboard',
    label: 'Bevestigd',
    themes: ['leaderboard', 'sociaal'],
    items: [
      {
        status: 'besloten',
        text: 'Voor de MVP is het leaderboard alleen binnen het eigen team zichtbaar.',
      },
      {
        status: 'besloten',
        text: 'De deelnemers/personen staan op de ranglijst (in de eerste test: Carsten en Benno), niet de teams.',
      },
      {
        status: 'besloten',
        text: 'Een competitie tussen teams valt buiten de MVP.',
      },
    ],
    open: [
      {
        text: 'Rangschikking op actie-XP, impactpunten of een combinatie?',
        followUp: {
          ref: 18,
          kind: 'deels',
          note: 'Beide waarden blijven als aparte kolommen zichtbaar en worden niet samengevoegd; welke kolom leidend is blijft open.',
        },
      },
      {
        text: 'De wekelijkse reset was een voorstel en is nog niet bevestigd.',
        followUp: {
          ref: 32,
          kind: 'vervangen',
          note: 'Het teamleaderboard loopt per kalendermaand in plaats van per week en begint elke nieuwe maand opnieuw.',
        },
      },
    ],
  },
  {
    n: 18,
    title: 'MVP-leaderboard: twee kolommen',
    label: 'Bevestigd',
    themes: ['leaderboard', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Eén leaderboard binnen het team, met personen als rijen en actie-XP en impactpunten als twee afzonderlijke kolommen.',
      },
      {
        status: 'besloten',
        text: 'De twee waarden blijven zichtbaar gescheiden; niet samenvoegen tot één gecombineerde score.',
      },
      {
        status: 'besloten',
        text: 'Voorbeeld met Carsten en Benno, zonder nu scores te verzinnen.',
      },
    ],
    open: [
      {
        text: 'Komt er één sortering/positie, en zo ja, welke kolom is leidend?',
      },
    ],
  },
  {
    n: 19,
    title: 'Scoremodel: efficiëntiescore',
    label: 'Voorlopige richting',
    themes: ['beloning', 'leaderboard'],
    items: [
      {
        status: 'idee',
        text: 'Naast actie-XP en impactpunten een derde maat: impact per gepubliceerde post (efficiëntiescore).',
      },
      {
        status: 'idee',
        text: 'Niet alle missies zijn publicaties; nicheonderzoek en buddyhulp tellen wel voor actie-XP, maar niet als noemer van de efficiëntiescore.',
      },
      {
        status: 'idee',
        text: 'Dit is een hypothese om te testen, geen definitieve formule.',
      },
      {
        status: 'idee',
        text: 'Bij weinig publicaties kan de ratio sterk schommelen.',
      },
    ],
  },
  {
    n: 20,
    title: 'Procesafspraak AI-coach',
    label: 'Procesafspraak',
    themes: ['proces', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach en zijn leervermogen worden later in dezelfde brainstormsessie uitgewerkt, niet uitgesteld naar een latere productversie.',
      },
      {
        status: 'besloten',
        text: 'Doel van deze sessie is het volledige conceptdocument uitwerken, inclusief open keuzes, waarna de MVP-scope kan worden afgebakend.',
      },
    ],
  },
  {
    n: 21,
    title: 'AI-gestuurde missies en marktonderzoek',
    label: 'Nieuwe richting',
    themes: ['ai-coach', 'research', 'missies'],
    items: [
      {
        status: 'idee',
        text: 'Inzicht gebruiker: de doelgroep (ondernemers en professionals die personal branding nog leren) weet vaak niet welke volgende stap verstandig is.',
      },
      {
        status: 'idee',
        text: 'Het platform moet daarom proactief passende volgende missies adviseren, in plaats van uitsluitend te vertrouwen op zelfbedachte taken.',
      },
      {
        status: 'voorstel',
        text: 'Voorgestelde agent: een markt- en contentanalyse-agent onderzoekt welke typen posts en onderwerpen binnen de gekozen niche momenteel goed presteren en destilleert daar toepasbare inzichten uit voor toekomstige missies en content.',
      },
      {
        status: 'voorstel',
        text: 'De AI-coach vertaalt die inzichten, samen met persoonlijke expertise, doelen en voortgang, naar concrete haalbare vervolgstappen.',
      },
      {
        status: 'voorstel',
        text: 'Geen automatische LinkedIn-koppeling als vereiste voor de eerste test.',
      },
    ],
    open: [
      {
        text: 'Welke signalen en databronnen zijn relevant en toegankelijk?',
      },
      {
        text: 'Hoe voorkomen we dat populariteit wordt verward met kwaliteit of causaliteit?',
        followUp: {
          ref: 38,
          kind: 'deels',
          note: 'De research-agent onderscheidt breed toepasbare principes, nichegebonden hypotheses en onbewezen trends; hoe bronnen en kwaliteit worden beoordeeld blijft open.',
        },
      },
      {
        text: 'Hoe bewaken we authenticiteit?',
      },
      {
        text: 'Hoe vaak wordt onderzoek ververst?',
        followUp: {
          ref: 39,
          kind: 'deels',
          note: 'De algemene research wordt maandelijks vernieuwd; of kans-alerts een aparte, lichte dagelijkse zoekslag nodig hebben blijft open.',
        },
      },
      {
        text: 'Welke autonomie heeft de gebruiker bij het kiezen of aanpassen van AI-missies?',
        followUp: {
          ref: 48,
          kind: 'deels',
          note: 'In de MVP mag de gebruiker een missie vervangen, doorschuiven of verwijderen, maar niet zelf de inhoud bewerken; hoe vervanging wordt gekozen, de registratie van de uitstelreden en eventuele gevolgen voor streaks bleven daar nog open.',
        },
      },
    ],
  },
  {
    n: 22,
    title: 'Kans-alerts',
    label: 'Brainstormbesluit',
    themes: ['research', 'missies', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'De marktanalysesignalering mag ook concrete kansen voor zichtbaarheid ontdekken, zoals relevante LinkedIn-discussies waarop de gebruiker inhoudelijk kan reageren.',
      },
      {
        status: 'voorstel',
        text: 'Voorkeursrichting: toon deze als losse, optionele kans-alerts waarmee deelnemers extra punten kunnen verdienen, naast de reguliere persoonlijke en teammissies.',
      },
      {
        status: 'voorstel',
        text: 'Een kans-alert kan verwijzen naar een actuele discussie, toelichten waarom die bij de niche past en een kleine concrete actie voorstellen.',
      },
      {
        status: 'voorstel',
        text: 'Voorkom beloning voor betekenisloze reacties of spam.',
      },
    ],
    open: [
      {
        text: 'Puntentoekenning voor kans-alerts.',
      },
      {
        text: 'Tijdsgevoeligheid van kans-alerts.',
      },
      {
        text: 'Verificatie van voltooiing.',
      },
      {
        text: 'Kunnen kans-alerts ook teamacties uitlokken?',
      },
    ],
  },
  {
    n: 23,
    title: 'Frequentie kans-alerts',
    label: 'Bevestigd',
    themes: ['research', 'missies'],
    items: [
      {
        status: 'besloten',
        text: 'De gebruiker kiest voor één dagelijkse selectie van relevante kansen, in plaats van doorlopende proactieve meldingen.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel: maximaal drie kans-alerts per dag, gerangschikt op relevantie voor de eigen niche en expertise, met concrete context en een optionele bonusmissie.',
      },
      {
        status: 'besloten',
        text: 'Kans-alerts blijven optioneel en onderbreken geen streak als ze niet worden uitgevoerd.',
      },
    ],
    open: [
      {
        text: 'Het aantal van drie kans-alerts per dag is nog niet bevestigd.',
      },
      {
        text: 'Het bezorgmoment is nog niet bevestigd.',
      },
      {
        text: 'De exacte puntentoekenning is nog niet bevestigd.',
      },
    ],
  },
  {
    n: 24,
    title: 'Missieduur',
    label: 'Bevestigd',
    themes: ['missies', 'planning'],
    items: [
      {
        status: 'besloten',
        text: 'Missies mogen ook grotere opdrachten van 30–60 minuten omvatten, niet uitsluitend microtaken van 5–15 minuten.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel voor het ontwerp: bied zowel korte als langere missies aan, met een tijdsinschatting en een passende XP-beloning.',
      },
      {
        status: 'besloten',
        text: 'De gebruiker heeft expliciet bevestigd dat langere opdrachten welkom zijn.',
      },
    ],
    open: [
      {
        text: 'De precieze verhouding tussen korte en langere missies.',
      },
      {
        text: 'De planningsfrequentie.',
        followUp: {
          ref: 25,
          kind: 'deels',
          note: 'Bevestigd is dat de AI-coach een weekplanning met missies voorstelt; het exacte aantal is nog niet besloten.',
        },
      },
    ],
  },
  {
    n: 25,
    title: 'Weekplanning en rustige onboarding',
    label: 'Bevestigd',
    themes: ['planning', 'onboarding', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach stelt een weekplanning met missies voor, in plaats van alleen losse dagelijkse keuzes.',
      },
      {
        status: 'besloten',
        text: 'Bij de start moet die planning niet te vol zijn: een laagdrempelige opbouw die de gebruiker niet overweldigt.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel ter bespreking: begin met 2–3 missies in de eerste week, combineer kleine acties met hooguit één grotere opdracht en schaal pas op naarmate de gebruiker ritme opbouwt.',
      },
    ],
    open: [
      {
        text: 'Het exacte aantal missies.',
      },
      {
        text: 'De aanpassing aan beschikbaarheid.',
        followUp: {
          ref: 27,
          kind: 'deels',
          note: 'De onboarding vraagt naar beschikbare tijd en stelt daarop een passende eerste weekplanning voor; hoe dat precies werkt blijft open.',
        },
      },
    ],
  },
];
