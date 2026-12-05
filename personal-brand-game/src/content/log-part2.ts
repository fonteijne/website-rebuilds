import type { LogEntry } from './types';

export const logPart2: LogEntry[] = [
  {
    n: 26,
    title: 'Beginners en ervaren gebruikers',
    label: 'Ontwerpvereiste',
    themes: ['doelgroep', 'onboarding', 'leaderboard'],
    items: [
      {
        status: 'besloten',
        text: 'Het platform moet zowel absolute beginners, die nog nooit actief aan personal branding hebben gewerkt, als ervaren gebruikers, die vooral de gamification aantrekkelijk vinden, bedienen.',
      },
      {
        status: 'besloten',
        text: 'Eén vaste hoeveelheid of moeilijkheid missies is daarom niet passend.',
      },
      {
        status: 'voorstel',
        text: 'Ontwerprichting ter bespreking: de onboarding vraagt naar ervaring, doelen en beschikbare tijd; de AI-coach past het niveau, de begeleiding en de weekplanning daarop aan.',
      },
      {
        status: 'voorstel',
        text: 'Beginners krijgen meer uitleg en kleine eerste stappen; gevorderden krijgen uitdagendere, strategische missies zonder onnodige basistutorials.',
      },
      {
        status: 'voorstel',
        text: 'Vergelijking op het leaderboard moet beginners niet structureel benadelen; actie-XP, persoonlijke groei en impact blijven afzonderlijk inzichtelijk.',
      },
    ],
    open: [{ text: 'Komen er expliciete niveaus of wordt de moeilijkheid volledig adaptief?' }],
  },
  {
    n: 27,
    title: 'Onboardingniveau door AI-coach',
    label: 'Bevestigd',
    themes: ['onboarding', 'ai-coach', 'planning'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach bepaalt via een kort onboardinggesprek het startniveau, in plaats van dat gebruikers zelf verplicht beginner/gemiddeld/ervaren selecteren.',
      },
      {
        status: 'besloten',
        text: 'De coach vraagt naar ervaring, eerdere publicaties, doelen, beschikbare tijd en eventuele drempels en stelt vervolgens een passende eerste weekplanning voor.',
      },
      {
        status: 'voorstel',
        text: 'Ontwerpvoorstel: het niveau is een aanpasbare inschatting, geen vast label; de gebruiker kan de inschatting corrigeren.',
      },
    ],
    open: [
      {
        text: 'Hoe vergelijken we missie-XP eerlijk tussen verschillende ervaringsniveaus?',
        followUp: {
          ref: 28,
          kind: 'deels',
          note: 'Bij 28 is het principe bevestigd: vergelijkbare actie-XP bij vergelijkbare inspanning; de exacte formule blijft uit te werken.',
        },
      },
    ],
  },
  {
    n: 28,
    title: 'Deterministische onboarding en eerlijke XP',
    label: 'Bevestigd',
    themes: ['onboarding', 'beloning', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'XP-principe: beginners en gevorderden verdienen vergelijkbare actie-XP bij vergelijkbare inspanning; hogere moeilijkheid leidt niet automatisch tot meer XP.',
      },
      {
        status: 'besloten',
        text: 'Onboardingarchitectuur: de intake bestaat uit een vaste, deterministische set vragen, niet uit een vrij AI-gesprek per gebruiker.',
      },
      {
        status: 'besloten',
        text: 'Reden: voorspelbare UX, consistente beoordeling en vermijden van onnodige AI-inferentiekosten.',
      },
      {
        status: 'besloten',
        text: 'De antwoorden worden via expliciete regels vertaald naar een startprofiel (ervaring per vaardigheid, doelen, beschikbare tijd, publicatiehistorie) en een voorlopig startniveau.',
      },
      {
        status: 'besloten',
        text: 'De AI-coach kan daarna het gestructureerde profiel gebruiken voor persoonlijke missies en advies.',
      },
      {
        status: 'voorstel',
        text: 'Alleen bij onvoldoende duidelijke antwoorden of voor complexere personalisatie een optionele AI-verdieping.',
      },
    ],
    open: [
      {
        text: 'Wat wordt de exacte XP-formule?',
        followUp: {
          ref: 50,
          kind: 'deels',
          note: 'Bij 50 is besloten dat vaste inspanningscategorieën de XP deterministisch bepalen; de exacte punten en grenzen liggen nog niet vast.',
        },
      },
      { text: 'Welke vragen komen er precies in de intake?' },
      { text: 'Welke scoringregels vertalen de antwoorden naar een startprofiel en startniveau?' },
      { text: 'Welke onderdelen van de eerste weekplanning kunnen zonder modelcall?' },
    ],
  },
  {
    n: 29,
    title: 'Missiegeneratie en herbruikbare bibliotheek',
    label: 'MVP-besluit',
    themes: ['missies', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'Voor de MVP genereert de AI-agent zelf gepersonaliseerde missies en workflows op basis van het onboardingprofiel en de doelen.',
      },
      {
        status: 'besloten',
        text: 'Elke bruikbare gegenereerde missie/workflow wordt opgeslagen in een herbruikbare library.',
      },
      {
        status: 'besloten',
        text: 'Bij een volgend verzoek zoekt de agent eerst naar passende bestaande workflows; alleen wanneer er geen geschikte is, genereert hij een nieuwe.',
      },
      {
        status: 'besloten',
        text: 'Zo ontstaat geleidelijk een groeiende kennisbasis en kunnen modelkosten dalen.',
      },
      {
        status: 'voorstel',
        text: 'Ontwerpvoorstel: bewaar per missie een gestructureerd sjabloon met doel, niveau, geschatte tijd, stappen, bewijs van afronding, XP en tags (niche, vaardigheid, kanaal).',
      },
      {
        status: 'voorstel',
        text: 'Scheid een generiek sjabloon van gebruikersspecifieke invulling en persoonsgegevens.',
      },
      {
        status: 'voorstel',
        text: 'Meet kwaliteit op uitvoering en bruikbaarheid, niet alleen likes; hergebruik niet automatisch elke nieuw gegenereerde missie als ‘goed’.',
      },
      {
        status: 'voorstel',
        text: 'Denk aan deduplicatie, versiebeheer en evaluatie om kwaliteitsverlies te voorkomen.',
      },
    ],
    open: [
      { text: 'Het ontwerpvoorstel voor missiesjablonen en de bibliotheek is nog uit te werken.' },
      {
        text: 'Wanneer wordt een gegenereerde missie geschikt verklaard voor hergebruik?',
        followUp: {
          ref: 30,
          kind: 'deels',
          note: 'Bij 30 staat dat een bibliotheekstatus ‘bewezen effectief’ niet uitsluitend op één afvinkactie mag rusten; het criterium zelf blijft open.',
        },
      },
    ],
  },
  {
    n: 30,
    title: 'Missieafronding en bewijs',
    label: 'MVP-besluit',
    themes: ['missies', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Succescriterium voor een individuele missie: afgerond betekent succesvol voor de MVP; aantoonbare groei in bereik of engagement is geen voorwaarde voor voltooiing of actie-XP.',
      },
      {
        status: 'besloten',
        text: 'Voor een publicatiemissie, bijvoorbeeld een LinkedIn-post schrijven en publiceren, moet de gebruiker bij het afvinken de URL van de gepubliceerde post als bewijslast toevoegen.',
      },
      {
        status: 'besloten',
        text: 'De URL hoeft in de MVP niet inhoudelijk of extern geverifieerd te worden.',
      },
      {
        status: 'besloten',
        text: 'Het platform kan wel een niet-lege, syntactisch geldige URL vereisen voor deze missiesoort.',
      },
      {
        status: 'besloten',
        text: 'Belangrijk onderscheid: missie-afronding door de gebruiker is niet hetzelfde als bewezen effectiviteit van een missie-template over meerdere gebruikers.',
      },
      {
        status: 'besloten',
        text: 'Een bibliotheekstatus ‘bewezen effectief’ mag niet uitsluitend op één afvinkactie worden gebaseerd.',
      },
      {
        status: 'besloten',
        text: 'Impactmeting blijft een afzonderlijke optionele laag, niet de toegangspoort tot XP.',
      },
    ],
    open: [
      {
        text: 'Krijgen andere missiesoorten een eigen eenvoudig bewijsveld?',
        followUp: {
          ref: 31,
          kind: 'beantwoord',
          note: 'Bij 31 is bevestigd dat voor andere missies waar passend een eenvoudige bevestiging of korte notitie volstaat, zonder universele bewijsverplichting.',
        },
      },
    ],
  },
  {
    n: 31,
    title: 'Bewijslast en persoonlijke groei',
    label: 'Bevestigd',
    themes: ['missies', 'leaderboard', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Bewijslast alleen wanneer logisch: publicatiemissies vereisen een URL naar de post, zonder externe controle in de MVP.',
      },
      {
        status: 'besloten',
        text: 'Voor andere missies volstaat waar passend een eenvoudige bevestiging of korte notitie; geen universele bewijsverplichting.',
      },
      {
        status: 'besloten',
        text: 'Leaderboard en persoonlijke progressie: naast de absolute actie-XP, impactpunten en voorgestelde efficiëntiescore wil de gebruiker relatieve groei ten opzichte van de eigen eerdere prestaties tonen (bijvoorbeeld week-op-week).',
      },
      {
        status: 'besloten',
        text: 'Zo zien beginners hun persoonlijke vooruitgang zonder uitsluitend met gevorderde teamleden vergeleken te worden.',
      },
    ],
    open: [
      { text: 'Wat wordt de exacte groeimetriek?' },
      { text: 'Hoe gaan we om met de nulmeting?' },
      {
        text: 'Hoe gaan we om met kleine aantallen?',
        followUp: {
          ref: 33,
          kind: 'deels',
          note: 'Bij 33 noemt een ontwerpwaarschuwing een minimumactiviteit of andere correctie voor kleine aantallen; de exacte regels blijven open.',
        },
      },
    ],
  },
  {
    n: 32,
    title: 'Maandelijks leaderboard',
    label: 'Bevestigd',
    themes: ['leaderboard', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Het teamleaderboard loopt per kalendermaand, niet per week en niet als één eeuwigdurende competitie.',
      },
      {
        status: 'besloten',
        text: 'Bij de start van een nieuwe maand begint de maandranglijst opnieuw.',
      },
      {
        status: 'voorstel',
        text: 'Totale verdiende XP, levels en historische prestaties blijven behouden, als voorgestelde uitwerking van de gekozen maandcyclus.',
      },
      {
        status: 'besloten',
        text: 'Persoonlijke voortgang kan daarnaast week-op-week zichtbaar blijven.',
      },
    ],
    open: [
      {
        text: 'Komen er maandelijkse prijzen of badges?',
        followUp: {
          ref: 33,
          kind: 'beantwoord',
          note: 'Bij 33 is bevestigd dat aan het einde van iedere kalendermaand badges of vergelijkbare erkenningen worden uitgedeeld.',
        },
      },
      {
        text: 'Hoe wordt impact-efficiëntie bij kleine aantallen behandeld?',
        followUp: {
          ref: 33,
          kind: 'deels',
          note: 'Bij 33 noemt een ontwerpwaarschuwing een minimumactiviteit of andere correctie voor kleine aantallen; de exacte regels blijven open.',
        },
      },
    ],
  },
  {
    n: 33,
    title: 'Maandelijkse beloningen',
    label: 'Bevestigd',
    themes: ['beloning', 'leaderboard'],
    items: [
      {
        status: 'besloten',
        text: 'Aan het einde van iedere kalendermaand worden badges of vergelijkbare erkenningen uitgedeeld.',
      },
      {
        status: 'voorstel',
        text: 'Voorgestelde categorieën: meeste actie-XP, grootste persoonlijke groei en hoogste impact-efficiëntie.',
      },
      {
        status: 'besloten',
        text: 'De maandelijkse competitie reset, maar verdiende badges blijven zichtbaar in het profiel.',
      },
      {
        status: 'voorstel',
        text: 'Ontwerpwaarschuwing: persoonlijke groei en impact-efficiëntie vragen een minimumactiviteit of andere correctie voor kleine aantallen.',
      },
    ],
    open: [
      { text: 'Wat zijn de exacte regels voor minimumactiviteit of correctie bij kleine aantallen?' },
      {
        text: 'Alleen symbolische badges, of ook extra XP of andere voordelen?',
        followUp: {
          ref: 34,
          kind: 'beantwoord',
          note: 'Bij 34 is bevestigd dat maandelijkse awards puur symbolisch zijn, zonder extra XP of functionele voordelen.',
        },
      },
    ],
  },
  {
    n: 34,
    title: 'Symbolische badges en profielfoto',
    label: 'Bevestigd',
    themes: ['beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Maandelijkse awards zijn puur symbolisch: geen extra XP of functionele voordelen.',
      },
      {
        status: 'besloten',
        text: 'Verdiende badges blijven in de profielhistorie.',
      },
      {
        status: 'besloten',
        text: 'Extra feature: de gebruiker kan badges die in de afgelopen kalendermaand zijn verdiend optioneel zichtbaar maken bij de profielfoto (bijvoorbeeld als kleine overlay of omlijsting).',
      },
      {
        status: 'besloten',
        text: 'Standaard niet verplicht tonen; de gebruiker kiest zelf of deze zichtbaar zijn.',
      },
    ],
    open: [
      {
        text: 'Wat gebeurt er als iemand meerdere badges in één maand verdient: één kiezen of meerdere tonen?',
        followUp: {
          ref: 35,
          kind: 'beantwoord',
          note: 'Bij 35 is bevestigd dat de gebruiker maximaal één badge tegelijk uitlicht en zelf kiest welke.',
        },
      },
      {
        text: 'Hoe lang blijft de foto-decoratie actief?',
        followUp: {
          ref: 36,
          kind: 'beantwoord',
          note: 'Bij 36 is bevestigd dat de uitgelichte badge automatisch vervalt bij de volgende maandcyclus.',
        },
      },
    ],
  },
  {
    n: 35,
    title: 'Uitgelichte statusbadge',
    label: 'Bevestigd',
    themes: ['beloning', 'leaderboard'],
    items: [
      {
        status: 'besloten',
        text: 'Bij de profielfoto kan de gebruiker maximaal één badge tegelijk uitlichten, ook wanneer meerdere awards zijn verdiend.',
      },
      {
        status: 'besloten',
        text: 'De badge is een optionele statusindicatie in het teamleaderboard/profiel, geen XP- of gameplayvoordeel.',
      },
      {
        status: 'besloten',
        text: 'De gebruiker kiest zelf welke van de badges uit de afgelopen kalendermaand wordt getoond; alle verdiende badges blijven in de profielhistorie.',
      },
    ],
    open: [
      {
        text: 'Vervalt de uitgelichte badge automatisch na een maand, of mag deze blijven staan tot de gebruiker een andere kiest?',
        followUp: {
          ref: 36,
          kind: 'beantwoord',
          note: 'Bij 36 is bevestigd dat de uitgelichte badge automatisch vervalt bij de volgende maandcyclus.',
        },
      },
    ],
  },
  {
    n: 36,
    title: 'Badgeverval',
    label: 'Bevestigd',
    themes: ['beloning'],
    items: [
      {
        status: 'besloten',
        text: 'De uitgelichte profielfoto-badge is tijdelijk en vervalt automatisch bij de volgende maandcyclus.',
      },
      {
        status: 'besloten',
        text: 'Bij opnieuw winnen kan de badge opnieuw worden uitgelicht.',
      },
      {
        status: 'besloten',
        text: 'De historische badge blijft bewaard.',
      },
    ],
  },
  {
    n: 37,
    title: 'Research als kernfunctie',
    label: 'Nieuw aandachtspunt',
    themes: ['research', 'ai-coach', 'missies'],
    items: [
      {
        status: 'voorstel',
        text: 'Research naar wat daadwerkelijk goed werkt voor personal branding is een essentieel onderdeel, juist omdat de gebruiker zelf een beginner is en niet weet welke strategieën en activiteiten effectief zijn.',
      },
      {
        status: 'voorstel',
        text: 'Het product moet niet uitsluitend opdrachten genereren op basis van willekeurige aannames: een researchlaag moet onderbouwde, niche- en doelafhankelijke inzichten leveren aan de AI-coach en missieplanner.',
      },
      {
        status: 'voorstel',
        text: 'Vermijd de claim dat populariteit of bereik automatisch gelijkstaat aan goede personal branding.',
      },
    ],
    open: [
      { text: 'Welke bronnen zijn gewenst?' },
      { text: 'Hoe diep gaat het onderzoek?' },
      {
        text: 'Welke kwaliteitscriteria gelden voor de research?',
        followUp: {
          ref: 38,
          kind: 'deels',
          note: 'Bij 38 is bevestigd dat principes, nichegebonden hypotheses en onbewezen trends worden onderscheiden en advies waar mogelijk met bronnen wordt onderbouwd; hoe kwaliteit wordt beoordeeld blijft open.',
        },
      },
      { text: 'Hoe worden onderzoeksbevindingen aan gebruikers uitgelegd?' },
    ],
  },
  {
    n: 38,
    title: 'Researchstrategie',
    label: 'Bevestigd',
    themes: ['research', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'De research-agent start bij algemene, onderbouwde best practices voor personal branding en vertaalt die vervolgens naar de specifieke niche, doelen en ervaringsfase van de gebruiker.',
      },
      {
        status: 'besloten',
        text: 'De niche bepaalt de toepassing en voorbeelden, niet de basisprincipes.',
      },
      {
        status: 'besloten',
        text: 'Maak onderscheid tussen breed toepasbare principes, nichegebonden hypotheses en onbewezen trends; onderbouw advies met bronnen waar mogelijk.',
      },
      {
        status: 'besloten',
        text: 'De AI-coach vertaalt de inzichten naar gepersonaliseerde missies.',
      },
    ],
    open: [
      {
        text: 'Hoe vaak wordt de research vernieuwd?',
        followUp: {
          ref: 39,
          kind: 'beantwoord',
          note: 'Bij 39 is bevestigd dat de algemene personal-branding-research één keer per maand wordt vernieuwd.',
        },
      },
      { text: 'Hoe worden bronnen en kwaliteit beoordeeld?' },
    ],
  },
  {
    n: 39,
    title: 'Researchfrequentie',
    label: 'Bevestigd',
    themes: ['research', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'De algemene personal-branding-research wordt één keer per maand vernieuwd, niet wekelijks en niet standaard bij iedere coachvraag.',
      },
      {
        status: 'besloten',
        text: 'Reden: de onderliggende best practices veranderen doorgaans niet zo snel; centrale caching en hergebruik beperken kosten.',
      },
      {
        status: 'besloten',
        text: 'De maandelijkse inzichten worden centraal opgeslagen en door de coach op individuele niches toegepast.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel ter afbakening: onderscheid deze maandelijkse strategische research van tijdgevoelige LinkedIn-kans-alerts, die zo nodig frequenter actuele signalen gebruiken.',
      },
    ],
    open: [
      {
        text: 'Hebben de kans-alerts een aparte, lichte dagelijkse zoekslag nodig?',
        followUp: {
          ref: 40,
          kind: 'deels',
          note: 'Bij 40 is besloten de dagelijkse opt-in kansenscan eerst in een vroege technische spike te onderzoeken; het go/no-go-besluit volgt nog.',
        },
      },
      {
        text: 'Welke bronnen zijn technisch toegankelijk?',
        followUp: {
          ref: 40,
          kind: 'deels',
          note: 'Bij 40 is dit als onderzoeksvraag in de technische spike opgenomen; het antwoord is nog open.',
        },
      },
    ],
  },
  {
    n: 40,
    title: 'Vroege technische spike: kostenefficiënte kansendetectie',
    label: 'Besluit',
    themes: ['research', 'proces'],
    items: [
      {
        status: 'besloten',
        text: 'Plan vroeg in de MVP-ontwerpfase een technische spike om te onderzoeken hoe de dagelijkse opt-in kansenscan kostenefficiënt kan werken.',
      },
      {
        status: 'besloten',
        text: 'Dit is een onzekerheid die vóór een architectuurkeuze gevalideerd moet worden.',
      },
      {
        status: 'besloten',
        text: 'Beoogde uitkomst: een klein werkend prototype met gemeten kosten, bronbeschikbaarheid, relevantie en latency.',
      },
      {
        status: 'besloten',
        text: 'Daarnaast een go/no-go-besluit en eventueel een goedkopere fallback (bijv. minder frequent of handmatig aangeleverde bronnen).',
      },
      {
        status: 'voorstel',
        text: 'Geen onbewezen claim dat LinkedIn-discussies via een publieke API volledig doorzoekbaar zijn.',
      },
    ],
    open: [
      {
        text: 'Welke bronnen en toegestane API’s leveren bruikbare, actuele nichegebonden discussies en kansen (inclusief beperkingen van LinkedIn-toegang)?',
      },
      { text: 'Kan één gedeelde scan per niche meerdere gebruikers bedienen, met goedkope personalisatie achteraf?' },
      {
        text: 'Welke combinatie van planning, caching, deduplicatie, filters en AI-rangschikking minimaliseert calls en tokens?',
      },
      { text: 'Wat zijn de kosten per actieve opt-in-gebruiker per dag/maand, en wat is de kwaliteit van de kansen?' },
      { text: 'Hoe vers zijn de resultaten en hoe voorkomen we irrelevante notificaties?' },
    ],
  },
  {
    n: 41,
    title: 'Proactieve AI-coach',
    label: 'Bevestigd',
    themes: ['ai-coach', 'planning'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach is niet alleen reactief, maar adviseert ook proactief wanneer een gebruiker vastloopt, weinig voortgang boekt of achterloopt op de weekplanning.',
      },
      {
        status: 'besloten',
        text: 'De coach kan bijvoorbeeld een kleinere vervolgstap voorstellen, een missie aanpassen of motiverende hulp aanbieden.',
      },
      {
        status: 'besloten',
        text: 'Dit is een gewenste productfunctie.',
      },
      {
        status: 'voorstel',
        text: 'Ontwerpprincipe: behulpzame, niet-bestraffende nudges; voorkom overmatige notificaties en onnodige AI-calls.',
      },
      {
        status: 'voorstel',
        text: 'Overweeg deterministische detectie van triggers en pas daarna optioneel een AI-gegenereerd advies.',
      },
    ],
    open: [
      { text: 'Wat zijn de concrete triggers?' },
      {
        text: 'Met welke frequentie adviseert de coach proactief?',
        followUp: {
          ref: 42,
          kind: 'deels',
          note: 'Bij 42 is bevestigd dat advies pas verschijnt wanneer de gebruiker het platform opent, zonder pushnotificaties; de exacte frequentie blijft open.',
        },
      },
      { text: 'Hoe ziet de MVP-implementatie eruit?' },
    ],
  },
  {
    n: 42,
    title: 'Proactieve coaching zonder push',
    label: 'Bevestigd',
    themes: ['ai-coach', 'planning'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach signaleert achterstand of blokkades proactief, maar toont het advies pas wanneer de gebruiker het platform opent.',
      },
      {
        status: 'besloten',
        text: 'Er worden geen pushnotificaties gestuurd enkel omdat iemand achterloopt op de weekplanning.',
      },
      {
        status: 'besloten',
        text: 'Het dashboard kan bij openen een contextuele, ondersteunende suggestie tonen (bijvoorbeeld een grote missie opsplitsen of een lichtere stap voorstellen).',
      },
      {
        status: 'besloten',
        text: 'Detectie van achterstand kan deterministisch plaatsvinden; AI wordt alleen ingeschakeld wanneer persoonlijke formulering of aanpassing nodig is.',
      },
      {
        status: 'voorstel',
        text: 'Houd advies niet-bestraffend en vermijd herhaalde meldingen.',
      },
      {
        status: 'besloten',
        text: 'Dit staat los van eventuele opt-in-kansenalerts en buddy-updates.',
      },
    ],
    open: [{ text: 'Welk notificatiegedrag krijgen opt-in-kansenalerts en buddy-updates? Dat wordt afzonderlijk bepaald.' }],
  },
  {
    n: 43,
    title: 'Lerende coach: toestemming en patroonherkenning',
    label: 'Bevestigd',
    themes: ['ai-coach', 'planning'],
    items: [
      {
        status: 'besloten',
        text: 'MVP: de coach mag op basis van gedrag (bijvoorbeeld korte missies wel afronden en lange vaak uitstellen) een aanpassing van de volgende weekplanning voorstellen, maar past de planning niet automatisch aan zonder bevestiging van de gebruiker.',
      },
      {
        status: 'later',
        text: 'Latere uitbreiding: patroonherkenning over herhaalde uitstelmomenten.',
      },
      {
        status: 'later',
        text: 'Als de gebruiker hetzelfde gedrag blijft vertonen, komt een tweede, expliciete reflectiecheck.',
      },
      {
        status: 'voorstel',
        text: 'Het getal zes in het voorbeeld is illustratief, niet per se de vastgestelde drempel.',
      },
      {
        status: 'later',
        text: 'De coach blijft ondersteunend en niet bestraffend; de gebruiker behoudt regie.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel: onderscheid bewust uitstel van structurele blokkades en bied verkleinen, vervangen of schrappen als opties.',
      },
    ],
    open: [{ text: 'Wat is de triggerdrempel voor de tweede reflectiecheck?' }, { text: 'Hoe ziet de UX van deze tweede check eruit?' }],
    quote: 'Weet je zeker dat je deze missie wilt blijven uitstellen? Je hebt dit al zes keer gedaan.',
  },
  {
    n: 44,
    title: 'Uitstelredenen expliciet uitvragen',
    label: 'Bevestigd',
    themes: ['ai-coach', 'planning'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach vraagt bij uitstel waarom een missie wordt uitgesteld, om niet alleen uit voltooiingsstatistieken te leren.',
      },
      {
        status: 'voorstel',
        text: 'Voorstel voor lichte, gestructureerde input: tijdgebrek, onzekerheid, niet relevant, te moeilijk of anders (vrije toelichting optioneel).',
      },
      {
        status: 'besloten',
        text: 'Gebruik de reden om een passende aanpassing voor te stellen, niet automatisch door te voeren: verkleinen, hulp bieden, vervangen of schrappen.',
      },
      {
        status: 'voorstel',
        text: 'Houd de interactie kort en niet-veroordelend; voorkom herhaald vragen bij elk klein uitstel.',
      },
    ],
    open: [
      {
        text: 'Op welk moment en hoe vaak wordt de vraag gesteld?',
        followUp: {
          ref: 45,
          kind: 'beantwoord',
          note: 'Bij 45 is voor de MVP bevestigd dat het platform direct naar de reden vraagt bij iedere keer dat een missie expliciet wordt uitgesteld.',
        },
      },
    ],
  },
  {
    n: 45,
    title: 'Uitstelinteractie',
    label: 'MVP en na-MVP bevestigd',
    themes: ['planning', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'MVP: bij iedere keer dat een gebruiker een missie expliciet uitstelt, vraagt het platform direct naar de reden met vaste antwoordopties (bijv. geen tijd, onzeker, te moeilijk, niet relevant, anders).',
      },
      {
        status: 'besloten',
        text: 'Dit is een korte deterministische interactie zonder AI-sessie of modelcall.',
      },
      {
        status: 'besloten',
        text: 'Sla reden en uitstelmoment op voor toekomstige analyse.',
      },
      {
        status: 'besloten',
        text: 'Eventuele aanpassingen blijven voorstellen die de gebruiker goedkeurt.',
      },
      {
        status: 'later',
        text: 'Na MVP: voeg bij deze interactie optioneel een knop ‘Chat hierover’ toe.',
      },
      {
        status: 'later',
        text: 'Alleen wanneer de gebruiker daarop klikt, wordt een AI-coachsessie gestart om de blokkade uitgebreider te bespreken en een passende oplossing te zoeken.',
      },
      {
        status: 'later',
        text: 'Zo blijven standaarduitstelmomenten goedkoop en voorspelbaar, met verdieping op verzoek.',
      },
      {
        status: 'voorstel',
        text: 'UX-aandachtspunt: de redenvraag mag niet veroordelend voelen; houd het bij één snelle keuze.',
      },
      {
        status: 'later',
        text: 'De later geplande tweede reflectiecheck bij herhaald uitstel blijft een afzonderlijke functie.',
      },
    ],
  },
  {
    n: 46,
    title: 'Weekplanning: automatisch plaatsen, aanpassen secundair',
    label: 'Bevestigd',
    themes: ['planning', 'ai-coach'],
    items: [
      {
        status: 'besloten',
        text: 'De AI-coach stelt de wekelijkse missies samen en plaatst ze automatisch op het dashboard, zonder voorafgaande goedkeuringsstap.',
      },
      {
        status: 'besloten',
        text: 'Gebruikers kunnen de planning of afzonderlijke missies achteraf aanpassen, maar die mogelijkheid wordt bewust niet prominent gepresenteerd.',
      },
      {
        status: 'besloten',
        text: 'De primaire ervaring is meteen aan de slag gaan met een concreet plan.',
      },
      {
        status: 'voorstel',
        text: 'UX-voorstel: een kleine secundaire actie ‘Aanpassen’ of een overflowmenu, geen dominante bewerkknoppen bij elke missie.',
      },
      {
        status: 'besloten',
        text: 'Dit verschilt van een door de coach voorgestelde wijziging op basis van gedrag: zulke latere wijzigingen blijven afhankelijk van gebruikersbevestiging.',
      },
    ],
    open: [
      {
        text: 'Wat kan de gebruiker precies wijzigen (missie vervangen, verplaatsen, schrappen, intensiteit aanpassen)?',
        followUp: {
          ref: 48,
          kind: 'beantwoord',
          note: 'Bij 48 is bevestigd: een missie vervangen, doorschuiven naar volgende week of verwijderen; de inhoud zelf bewerken mag niet.',
        },
      },
      {
        text: 'Hoe beïnvloedt aanpassen de XP en streaks?',
        followUp: {
          ref: 49,
          kind: 'deels',
          note: 'Bij 49 is bevestigd dat vervangen op zichzelf geen XP oplevert; de overige gevolgen voor XP en streaks, zoals bij doorschuiven en verwijderen, blijven open.',
        },
      },
    ],
  },
  {
    n: 47,
    title: 'Weeklijst zonder dagplanning',
    label: 'Bevestigd',
    themes: ['planning', 'proces'],
    items: [
      {
        status: 'besloten',
        text: 'Voor de MVP is de automatisch gegenereerde planning één flexibele weeklijst met missies die de gebruiker in eigen tempo en in willekeurige volgorde mag uitvoeren.',
      },
      {
        status: 'besloten',
        text: 'Er worden geen vaste uitvoerdagen opgelegd.',
      },
      {
        status: 'besloten',
        text: 'De lijst blijft de primaire dashboardweergave; het aanpassen ervan blijft een secundaire, niet-prominente actie.',
      },
      {
        status: 'besloten',
        text: 'Het openstaande punt over ‘planning aanpassen’ heeft prioriteit vóór verdere detaillering van de kalender-UX.',
      },
    ],
    open: [
      {
        text: 'Wat omvat ‘planning aanpassen’ precies (bijvoorbeeld een missie vervangen, verwijderen, uitstellen naar volgende week of moeilijkheid/tijdsduur veranderen)?',
        followUp: {
          ref: 48,
          kind: 'beantwoord',
          note: 'Bij 48 is bevestigd: een missie vervangen, doorschuiven naar volgende week of verwijderen; de inhoud zelf bewerken mag niet.',
        },
      },
      {
        text: 'Welke gevolgen heeft aanpassen voor XP en streaks?',
        followUp: {
          ref: 49,
          kind: 'deels',
          note: 'Bij 49 is bevestigd dat vervangen op zichzelf geen XP oplevert; de overige gevolgen voor XP en streaks, zoals bij doorschuiven en verwijderen, blijven open.',
        },
      },
    ],
  },
  {
    n: 48,
    title: 'Betekenis van ‘planning aanpassen’',
    label: 'Bevestigd',
    themes: ['planning', 'missies'],
    items: [
      {
        status: 'besloten',
        text: 'In de MVP mag de gebruiker vanuit een subtiele secundaire actie drie wijzigingen uitvoeren op de flexibele weeklijst: (1) een missie vervangen, (2) een missie doorschuiven naar volgende week, (3) een missie verwijderen.',
      },
      {
        status: 'besloten',
        text: 'De gebruiker mag niet zelf de inhoud, opdrachttekst of voltooiingscriteria van een missie bewerken.',
      },
      {
        status: 'besloten',
        text: 'Dit is een bewuste productgrens: missies blijven door het systeem gedefinieerd, met consistente bewijsvereisten en XP.',
      },
      {
        status: 'besloten',
        text: 'Bij vervangen wordt een andere missie gekozen/gegenereerd, niet de oorspronkelijke missie handmatig herschreven.',
      },
    ],
    open: [
      { text: 'Hoe wordt de uitstelreden bij doorschuiven geregistreerd? Nog concreet uit te werken.' },
      { text: 'Welke gevolgen heeft verwijderen voor streaks? Nog concreet uit te werken.' },
      {
        text: 'Hoe wordt vervanging gekozen: automatisch door de AI-coach of via een beperkte lijst alternatieven?',
        followUp: {
          ref: 49,
          kind: 'beantwoord',
          note: 'Bij 49 is bevestigd dat het platform drie alternatieve missies toont waaruit de gebruiker er één kiest.',
        },
      },
    ],
  },
  {
    n: 49,
    title: 'Missie vervangen: drie alternatieven',
    label: 'Bevestigd',
    themes: ['missies', 'planning', 'beloning'],
    items: [
      {
        status: 'besloten',
        text: 'Wanneer een gebruiker in de MVP een missie wil vervangen, presenteert het platform drie alternatieve missies waaruit de gebruiker één kiest.',
      },
      {
        status: 'besloten',
        text: 'De alternatieven moeten aansluiten bij het gebruikersprofiel, de doelen en de weekplanning; de missie-inhoud zelf blijft niet handmatig bewerkbaar.',
      },
      {
        status: 'besloten',
        text: 'De bestaande missiebibliotheek wordt eerst geraadpleegd, met AI-generatie indien nodig.',
      },
      {
        status: 'besloten',
        text: 'Vervangen is geen voltooiing en levert op zichzelf geen XP op.',
      },
    ],
    open: [
      {
        text: 'Moeten alternatieven qua tijdsinvestering en moeilijkheid vergelijkbaar zijn met de oorspronkelijke missie, of mag de gebruiker bewust een lichtere/zwaardere optie kiezen?',
        followUp: {
          ref: 50,
          kind: 'beantwoord',
          note: 'Bij 50 is bevestigd dat de drie alternatieven lichter, vergelijkbaar en uitdagender zijn, met bijbehorende actiepunten.',
        },
      },
    ],
  },
  {
    n: 50,
    title: 'Actiepunten: vaste categorieën',
    label: 'Bevestigd',
    themes: ['beloning', 'missies'],
    items: [
      {
        status: 'besloten',
        text: 'Actiepunten/actie-XP worden toegekend via vaste inspanningscategorieën, niet via een door de AI-agent vrij bepaalde score per missie.',
      },
      {
        status: 'voorstel',
        text: 'Voorlopige illustratie: 10, 25 en 50 XP voor licht, gemiddeld en zwaar.',
      },
      {
        status: 'besloten',
        text: 'De agent classificeert een missie in een categorie; de categorie bepaalt deterministisch de XP.',
      },
      {
        status: 'besloten',
        text: 'Bij vervanging blijven drie alternatieven beschikbaar (lichter, vergelijkbaar, uitdagender), met bijbehorende actiepunten.',
      },
      {
        status: 'besloten',
        text: 'Impactpunten voor resultaten blijven afzonderlijk.',
      },
    ],
    open: [
      { text: 'Hoeveel XP levert elke categorie precies op? Nog niet vastgesteld.' },
      { text: 'Waar liggen de grenzen tussen de categorieën? Nog niet vastgesteld.' },
    ],
  },
  {
    n: 51,
    title: 'Sessiestatus: brainstorm gepauzeerd',
    label: 'Gepauzeerd',
    themes: ['proces'],
    items: [
      {
        status: 'besloten',
        text: 'De gebruiker heeft gevraagd de brainstorm nu af te ronden.',
      },
      {
        status: 'besloten',
        text: 'Niet nu verder doorvragen.',
      },
    ],
    open: [
      { text: 'Bij hervatting eerst: de categoriegrenzen uitwerken.' },
      { text: 'Bij hervatting eerst: de anti-gamingregels uitwerken.' },
      { text: 'Daarna: de resterende MVP-specificatie en validatie.' },
    ],
  },
];
