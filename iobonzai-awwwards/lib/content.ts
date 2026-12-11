/**
 * All copy for the iO Bonzai sales page lives here (CLAUDE.md: no content in components).
 *
 * Source rule: every claim about iO Bonzai is taken from the live site iobonzai.com
 * (homepage, /demo, FAQ, legal pages), sometimes shortened or reordered for a
 * sales-page structure. Nothing is invented: no metrics, testimonials or timelines.
 * Third-party statistics are quoted with source and year (see `problem.stats`).
 *
 * Section order follows the research blueprint (README → "Sales page structure").
 */

export const site = {
  name: "iO Bonzai",
  /** Canonical brand domain (old site). The deploy URL comes from lib/seo.ts. */
  url: "https://www.iobonzai.com",
  title: "iO Bonzai | Unified, secure AI platform for all organizations",
  description:
    "iO Bonzai unifies AI across your tools and teams—secure, EU-hosted and ready to scale. Control brand quality, cost and compliance. Book a demo.",
  ogTitle: "All your AI, unified, secure and ready to scale",
  ogDescription:
    "Unify AI across tools and teams. Maintain control over brand quality, cost and compliance—with EU-hosted, enterprise-grade security.",
  phone: "+32 (0)498 61 14 84",
  phoneHref: "tel:+32498611484",
  /** No public sales address on iobonzai.com. Empty = no mailto fallback in forms. */
  salesEmail: "",
  parent: { name: "iO", url: "https://www.iodigital.com" },
  company: {
    legalName: "iO Group NV",
    street: "Zavelheide 15",
    postalCode: "2200",
    city: "Herentals",
    country: "Belgium",
    countryCode: "BE",
    enterpriseNumber: "0712.677.311",
  },
};

export const cta = {
  primary: { label: "Book my demo", href: "/demo" },
  header: { label: "Book my demo", href: "/demo" },
  contact: { label: "Get in touch", href: "/get-in-touch" },
  expert: { label: "Talk to an expert", href: site.phoneHref, value: site.phone },
  /**
   * The one demo reassurance line (live homepage demo block wording), rendered by
   * components/ui/Reassurance as two nowrap promises split on " · ". On / it shows in the hero and
   * the demo band (plus the mobile menu), not under every CTA; also on /demo (mobile), /get-in-touch
   * and the legal CTA. The /demo "What can you expect?" list and the FAQ use the same two promises.
   */
  reassurance: "30-minute walkthrough · No obligation",
};

export const nav = [
  { label: "Platform", href: "/#platform" },
  { label: "Use cases", href: "/#use-cases" },
  { label: "Security", href: "/#security" },
  { label: "FAQ", href: "/#faq" },
] as const;

/* ------------------------------------------------------------------ */
/* 1. Hero                                                             */
/* ------------------------------------------------------------------ */

/**
 * "EU-\u2060hosted": a word joiner after the hyphen, so the eyebrow and chips never break inside the
 * word (it did at 320px). Not U+2011 (non-breaking hyphen): Manrope's latin subset has no glyph for
 * it, so that hyphen would render in a fallback font. The joiner is invisible and needs no glyph.
 */
const EU_HOSTED = "EU-\u2060hosted";

export const hero = {
  eyebrow: `The unified AI platform · ${EU_HOSTED}`,
  /** Brand line kept verbatim (split per visual line for the CSS reveal). */
  titleLines: ["All your AI,", "unified, secure", "and ready to scale."],
  /** Concrete subheadline (what, for whom, why different) built from site claims. */
  lead:
    "One secure platform for every team: a branded company GPT, ready-made AI agents for marketing and one AI layer across your tools. Your teams move fast, while you keep control over brand quality, cost and compliance.",
  primary: { label: "Book my demo", href: "/demo" },
  secondary: { label: "Explore the platform", href: "#platform" },
  reassurance: cta.reassurance,
  trust: [
    { icon: "shield", label: "ISO 27001 certified" },
    { icon: "eu", label: EU_HOSTED },
    { icon: "check", label: "GDPR-by-design" },
    { icon: "lock", label: "Never used to train models" },
  ],
  /** Hero product mock (recreated from the real Bonzai Chat UI screenshot on the site). */
  mock: {
    brand: "iO Bonzai",
    searchPlaceholder: "Search models...",
    models: [
      { id: "bonzai", label: "iO Bonzai", icon: "bonzai" },
      { id: "assistants", label: "Assistants", icon: "feather" },
      { id: "openai", label: "iO Bonzai OpenAI", icon: "openai" },
      { id: "google", label: "iO Bonzai Google", icon: "google" },
      { id: "anthropic", label: "iO Bonzai Anthropic", icon: "anthropic" },
    ],
    greeting: "Good morning,…",
    greetingSub: "Use iO Bonzai for general-purpose tasks.",
    inputPlaceholder: "Message iO Bonzai",
    /** Illustrative prompt typed in the mock (an example task, not a claim). */
    prompt: "Rewrite our product page intro in our tone of voice",
    usage: "0.0 % used",
    tags: ["On-brand", "EU-hosted", "Your data stays yours"],
  },
};

/* ------------------------------------------------------------------ */
/* 2. Client logos                                                     */
/* ------------------------------------------------------------------ */

export const clients = {
  title: "Brands we’re proud to build iO Bonzai with",
  /**
   * w/h = SVG viewBox (aspect ratio); files in public/img/logos.
   * scale = optical correction: compact marks with small type (PoA, Sibelga, BIV) read smaller
   * than bold wordmarks at the same height.
   */
  logos: [
    { name: "Port of Antwerp", file: "client-port-of-antwerp.svg", w: 120, h: 53, scale: 1.3 },
    { name: "Essent", file: "client-essent.svg", w: 119, h: 26, scale: 1 },
    { name: "Miele", file: "client-miele.svg", w: 139, h: 34, scale: 1 },
    { name: "Sibelga", file: "client-sibelga.svg", w: 119, h: 55, scale: 1.3 },
    { name: "Plopsa", file: "client-plopsa.svg", w: 120, h: 45, scale: 1 },
    { name: "BIV", file: "client-biv.svg", w: 73, h: 73, scale: 1.35 },
  ],
};

/* ------------------------------------------------------------------ */
/* 3. Problem (PAS) + before/after                                     */
/* ------------------------------------------------------------------ */

export const problem = {
  eyebrow: "The problem",
  title: "Your teams already use AI. Just not together.",
  body: [
    "AI adoption often leads to isolated tools, shadow IT, and compliance risk.",
    "Generic AI tools create inconsistent output, data risk and uneven adoption.",
  ],
  /** Neutral third-party data, shown with source and year (research-cro.md, R16). */
  stats: [
    {
      value: 78,
      suffix: "%",
      label: "of AI users bring their own AI tools to work",
      source: "Microsoft & LinkedIn, Work Trend Index 2024",
      href: "https://news.microsoft.com/source/2024/05/08/microsoft-and-linkedin-release-the-2024-work-trend-index-on-the-state-of-ai-at-work/",
    },
    {
      value: 48,
      suffix: "%",
      label: "of privacy and security professionals admit entering non-public company information into GenAI tools",
      source: "Cisco Data Privacy Benchmark 2024",
      href: "https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2024/m01/organizations-ban-use-of-generative-ai-over-data-privacy-security-cisco-study.html",
    },
    {
      value: 27,
      suffix: "%",
      label: "of organizations had banned GenAI, at least temporarily",
      source: "Cisco Data Privacy Benchmark 2024",
      href: "https://newsroom.cisco.com/c/r/newsroom/en/us/a/y2024/m01/organizations-ban-use-of-generative-ai-over-data-privacy-security-cisco-study.html",
    },
  ],
  diagram: {
    title: "From AI silos to one AI layer",
    beforeLabel: "Without iO Bonzai",
    afterLabel: "With iO Bonzai",
    /** Generic categories of scattered AI use (illustrative, no vendor names). */
    silos: [
      "Personal chatbot accounts",
      "AI inside the CMS",
      "AI inside the CRM",
      "Browser plug-ins",
      "Translation tools",
      "Standalone writing apps",
    ],
    beforePoints: ["Isolated tools", "Shadow IT", "Inconsistent output", "Compliance risk"],
    hub: "iO Bonzai",
    hubCaption: "One unified, secure AI layer",
    afterPoints: ["One secure environment", "Same quality everywhere", "Full visibility for IT and legal"],
  },
};

/* ------------------------------------------------------------------ */
/* 4. Platform (Chat / Apps / Connect)                                 */
/* ------------------------------------------------------------------ */

export type ProductId = "chat" | "apps" | "connect";

export const platform = {
  eyebrow: "Introducing iO Bonzai",
  title: "Your AI platform for structure, speed and compliance",
  lead: "Three building blocks, one platform. Start where your teams need it most and grow from there.",
  products: [
    {
      id: "chat" as ProductId,
      name: "Bonzai",
      nameStrong: "Chat",
      tagline: "A trusted AI-sidekick for everyday work",
      outcome: "Every team gets a secure company GPT that works in your tone of voice.",
      body: "A secure, branded GPT for all your teams. Aligned with your content, guidelines and tone of voice. Choose the model that fits your needs: ChatGPT, Gemini or Claude.",
      bullets: ["Everyday AI for faster work", "Secure and on-brand", "Aligned with your content"],
      visual: "chat",
      cta: { label: "See Chat in a demo", href: "/demo?interest=chat" },
    },
    {
      id: "apps" as ProductId,
      name: "Bonzai",
      nameStrong: "Apps",
      tagline: "Ready-made AI for marketing teams",
      outcome: "Marketing ships GEO, content and campaign work with ready-made AI agents.",
      body: "Ready-to-use AI agents for GEO, content operations, conversational search, campaigns and more. Built to accelerate marketing performance, without losing control.",
      bullets: ["AI for real marketing tasks", "Ready to use", "ROI & business impact"],
      visual: "apps",
      cta: { label: "See Apps in a demo", href: "/demo?interest=geo" },
    },
    {
      id: "connect" as ProductId,
      name: "Bonzai",
      nameStrong: "Connect",
      tagline: "One AI layer connecting your entire ecosystem",
      outcome: "One set of AI rules across your data, tools and workflows.",
      body: "Bonzai Connect coordinates how AI interacts with your data, tools and workflows. Creating one consistent AI layer across your tools, so content, automation and insights follow the same rules and quality standards everywhere.",
      bullets: ["One AI layer for your data", "Same quality everywhere", "No more AI silos"],
      visual: "connect",
      cta: { label: "See Connect in a demo", href: "/demo?interest=cms" },
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5. How it works                                                     */
/* ------------------------------------------------------------------ */

/** Built from site claims; no timelines (to be confirmed by iO, see README). */
export const howItWorks = {
  eyebrow: "How it works",
  title: "From scattered tools to one AI layer in three steps",
  steps: [
    {
      n: "01",
      title: "Connect your ecosystem",
      body: "Link iO Bonzai to your data, tools and workflows, from CMS and CRM to DAM and HubSpot.",
    },
    {
      n: "02",
      title: "Make it yours",
      body: "Add your brand guidelines, content and tone of voice, then pick a model for each task.",
    },
    {
      n: "03",
      title: "Scale with control",
      body: "Roll out to every team with shared standards, while IT and legal keep oversight.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6. Use cases                                                        */
/* ------------------------------------------------------------------ */

/** Bodies shortened from the live site (~150 → ~115 visible words); the kicker and title carry the rest. */
export const useCases = {
  eyebrow: "Use cases",
  title: "What our clients use iO Bonzai for",
  items: [
    {
      id: "bonzai-chat",
      kicker: "Bonzai Chat & Assistants",
      title: "Everyday AI, on-brand and under control.",
      body: "A secure company GPT, aligned with your brand, policies and teams.",
      image: "useChat",
      alt: "Bonzai Chat interface with a model picker for iO Bonzai, Assistants, OpenAI, Google and Anthropic models",
    },
    {
      id: "geo-tracker",
      kicker: "GEO Tracker",
      title: "Understand how AI models see your brand.",
      body: "Visibility now depends on how AI models interpret and cite your content.",
      image: "useGeo",
      alt: "GEO Tracker dashboard showing brand visibility scores across AI models",
    },
    {
      id: "io-search",
      kicker: "iO Search",
      title: "Intent-based search for your website or internal knowledge base.",
      body: "Users get relevant answers in context, not lists of results.",
      image: "useSearch",
      alt: "iO Search contextual search field",
    },
    {
      id: "cms-integration",
      kicker: "Integrates with any CMS",
      title: "Reinvent your content operations.",
      body: "Translations, page building, SEO & GEO and promptable analytics across all your tools and channels.",
      image: "useCms",
      alt: "Grid of connected content tools around the iO Bonzai icon",
    },
    {
      id: "hubspot-integration",
      kicker: "HubSpot Integration",
      title: "HubSpot workflows infused with secure, EU-hosted AI.",
      body: "Governed AI that enhances automation without compromising data protection, brand standards or accountability.",
      image: "useHubspot",
      alt: "HubSpot icon next to ISO 27001, EU and GDPR badges",
    },
  ],
};

/** Decorative, scroll-linked text band (aria-hidden). */
export const band = ["Unified", "Secure", "On-brand", "EU-hosted", "Ready to scale"];

/* ------------------------------------------------------------------ */
/* 7. Mid-page demo CTA                                                */
/* ------------------------------------------------------------------ */

export const demoBand = {
  title: "See Bonzai in action",
  body: [
    "Bonzai connects strategy, creativity and technology into one AI platform. But the real difference becomes clear when you see it working.",
    "In a short demo we’ll show how teams use Bonzai to create, manage and scale content, campaigns and experiences.",
  ],
  reassurance: cta.reassurance,
  cta: { label: "Book my demo", href: "/demo" },
};

/* ------------------------------------------------------------------ */
/* 8. Models                                                           */
/* ------------------------------------------------------------------ */

export const models = {
  eyebrow: "Model choice",
  title: "iO Bonzai works with leading AI models",
  body: "Safe doesn’t mean limited. iO Bonzai gives access to multiple leading language models in a controlled setup. Customer data is never used to train models.",
  /** w/h = SVG viewBox (the files have generous vertical padding). */
  logos: [
    { name: "OpenAI", file: "model-openai.svg", w: 861, h: 410 },
    { name: "Anthropic", file: "model-anthropic.svg", w: 924, h: 410 },
    { name: "Google Gemini", file: "model-google-gemini.svg", w: 699, h: 410 },
    { name: "Mistral AI", file: "model-mistral-ai.svg", w: 782, h: 410 },
    { name: "DeepSeek", file: "model-deepseek.svg", w: 1058, h: 410 },
  ],
};

/* ------------------------------------------------------------------ */
/* 9. Why iO Bonzai (per stakeholder)                                  */
/* ------------------------------------------------------------------ */

export const why = {
  eyebrow: "Why iO Bonzai?",
  title: "Built for every seat at the table",
  lead: "AI decisions involve marketing, IT, legal and leadership. iO Bonzai gives each of them what they need.",
  reasons: [
    {
      audience: "For IT & legal",
      title: "Eliminate Shadow IT",
      body: "Isolated AI tools increase security and compliance risk. iO Bonzai centralizes AI usage in one secure environment, giving IT and legal full visibility and control.",
      image: "reasonShadowIt",
    },
    {
      audience: "For every team",
      title: "Close the AI Literacy Gap",
      body: "Many teams are only using a fraction of what AI can offer. iO Bonzai provides safe workflows, standards, and guidance, reducing reputational risk across the organization.",
      image: "reasonLiteracy",
    },
    {
      audience: "For marketing",
      title: "Accelerate marketing performance",
      body: "Marketing teams produce more and stay visible in AI answers, without compromising brand quality.",
      image: "reasonModels",
    },
    {
      audience: "For leadership",
      title: "Get better outcomes",
      body: "When AI is safe and structured, results improve. iO Bonzai turns AI from a fragmented cost into a scalable driver of quality, efficiency and ROI.",
      image: "reasonOutcomes",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10. Security                                                        */
/* ------------------------------------------------------------------ */

export const security = {
  eyebrow: "Security & compliance",
  title: "Designed for high security standards",
  /** First sentence of the live security text; its other claims are the points below (each once). */
  body: "Compliant with European data standards and designed for regulated environments.",
  badges: ["ISO 27001", "EU", "GDPR"],
  /**
   * The DPA links sit on the two points the DPA backs (Art. 28 GDPR; Annex 2 sub-processors and
   * locations), first in the grid. ISO 27001 "certified", "never used to train" and the EU AI Act keep
   * the live-site wording but come later and never directly under a DPA link (README open questions
   * 3, 5 and 7). From sm the grid fills column by column: GDPR, EU-hosted, Full visibility in the
   * left column; ISO, training, AI Act in the right one.
   */
  points: [
    {
      icon: "check",
      title: "GDPR-by-design",
      body: "GDPR alignment built into the platform.",
      link: { label: "Read the data processing agreement", href: "/bonzai-data-processing" },
    },
    {
      icon: "eu",
      title: "EU-hosted",
      // Locations: DPA Annex 2 ("Location of data processing").
      body: "Processed in the EU (Ireland and Luxembourg) by the sub-processors listed in our data processing agreement.",
      link: { label: "See the sub-processors", href: "/bonzai-data-processing#annex-2-list-of-sub-processors" },
    },
    { icon: "eye", title: "Full visibility and control", body: "IT and legal oversee all AI use in one place." },
    { icon: "shield", title: "ISO 27001 certified", body: "ISO-certified processes for information security." },
    { icon: "lock", title: "Never used to train models", body: "Your company data stays out of model training." },
    { icon: "scale", title: "Aligned with the EU AI Act", body: "Standards and guidance for responsible AI use." },
  ] as { icon: string; title: string; body: string; link?: { label: string; href: string } }[],
};

/* ------------------------------------------------------------------ */
/* 11. Platform + people (built by iO)                                 */
/* ------------------------------------------------------------------ */

/**
 * Short on purpose (~45 visible words): the FAQ ("Who developed iO Bonzai?", "What about custom AI
 * solutions?") keeps the long versions (dedicated iO team, "across industries", business processes).
 */
export const builtByIo = {
  eyebrow: "Platform + people",
  statement: "Not a single AI app, but your organization’s AI infrastructure.",
  columns: [
    {
      title: "Built by iO",
      body: "Ongoing R&D in AI, data integration, security and automation.",
    },
    {
      title: "Extended for your processes",
      body: "Custom AI agents and workflows on the platform.",
    },
  ],
  footnote: "Validated in real-world use cases.",
};

/* ------------------------------------------------------------------ */
/* 12. FAQ                                                             */
/* ------------------------------------------------------------------ */

export const faq = {
  eyebrow: "FAQ",
  title: "Questions, answered",
  stillTitle: "Still have a question?",
  items: [
    {
      q: "Who is iO Bonzai for?",
      a: "iO Bonzai is built for organizations that want to use AI across their teams and systems in a controlled and secure way. It is designed for marketing, content, product and operations teams that work with multiple tools and large amounts of data and need one unified AI layer instead of isolated AI features in separate platforms.",
    },
    {
      q: "What makes iO Bonzai stand out?",
      a: "Bonzai is not a single AI app, but an organization’s AI infrastructure across systems like CMS, CRM, DAM and support tools. It brings integrations, governance, and orchestration together in one platform. Unlike embedded AI features in individual tools, Bonzai ensures consistency, security and scalability across the entire digital landscape.",
    },
    {
      q: "How is this different from the AI features already in our tools?",
      a: "Built-in AI only works inside its own tool, with its own rules. iO Bonzai connects your CMS, CRM and other tools in one AI layer, so the same guidelines and quality standards apply wherever your teams use AI.",
    },
    {
      q: "Which AI models can we use?",
      a: "ChatGPT, Gemini and Claude, all within iO Bonzai’s controlled setup, so each team can pick the model that fits the task.",
    },
    {
      q: "Is our data used to train AI models?",
      a: "No. Your data is never used to train the underlying AI models. iO Bonzai is EU-hosted and built for regulated environments.",
    },
    {
      q: "Where is our data processed, and by whom?",
      // Only what the DPA says: Annex 2 (sub-processors, locations), §9.2 (notice of changes). §9.1 also
      // allows other sub-processors, so never call the list complete. Terms "Definitions": "(currently)".
      a: "iO Bonzai currently runs on Microsoft Azure OpenAI, AWS Bedrock and Google Cloud. Annex 2 of our data processing agreement lists them as sub-processors, processing data in Ireland and Luxembourg. The list may change; iO notifies customers when its sub-processors change.",
      link: { label: "See the sub-processors", href: "/bonzai-data-processing#annex-2-list-of-sub-processors" },
    },
    {
      q: "Who owns our prompts and outputs?",
      a: "iO claims no ownership over the generated output, nor over your input, as set out in our terms. Outputs may be subject to specific licensing terms of the underlying AI tools.",
      link: { label: "Read the terms", href: "/terms-conditions#intellectual-property" },
    },
    {
      q: "How does iO Bonzai handle security and compliance?",
      // The DPA link backs only DPA content (Art. 28 GDPR, Annex 1-3). ISO 27001 "certified" and the EU AI Act
      // claims stay out of this answer until iO confirms them (README open questions 3 and 7).
      a: "All AI use runs through one secure, EU-hosted environment that IT and legal can oversee. Our data processing agreement, made under Article 28 of the GDPR, sets out how personal data is processed, the technical and organisational security measures and the sub-processors involved.",
      link: { label: "Data processing agreement", href: "/bonzai-data-processing" },
    },
    {
      q: "Who developed iO Bonzai?",
      a: "iO Bonzai is part of iO. iO’s own product and engineering team builds and maintains the platform, keeps investing in R&D and has proven it in real-world use cases across industries.",
    },
    {
      q: "What about custom AI solutions?",
      a: "On top of the Bonzai platform, iO develops custom AI agents and workflows tailored to specific business processes, with a strong focus on user and customer experience. This allows organizations to combine a stable AI foundation with use-case specific solutions for marketing, customer service and operations without duplicating integrations, data flows or governance for every new AI use case.",
    },
    {
      q: "What happens in the demo?",
      a: "A 30-minute walkthrough of iO Bonzai, focused on the use cases you care about most, with no obligation and no technical setup required.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 13. Final CTA + demo form                                           */
/* ------------------------------------------------------------------ */

export const finalCta = {
  /** Not "Book your personal demo": that is the form title (and how the lead starts) right below. */
  eyebrow: "Your next step",
  titleLines: ["All your AI.", "Unified, secure", "& ready to scale."],
  lead: "Book your personal demo and explore how your organization can move faster with AI, without losing control over brand quality, cost or compliance.",
  nextTitle: "What happens next",
  next: [
    { n: "1", title: "Tell us about your team", body: "Share a few details and the use cases you’re curious about." },
    { n: "2", title: "We’ll be in touch", body: "Our team gets back to you to plan a moment that suits you." },
    { n: "3", title: "Your 30-minute demo", body: "A walkthrough of the platform, tailored to your use cases." },
  ],
  expect: [
    "30-minute walkthrough",
    "No obligation, no technical setup required",
    "AI agents for marketing teams",
    "Built for security, governance and scale",
    "Works with your existing tools and data",
  ],
  altContact: "Prefer to talk first?",
};

/* ------------------------------------------------------------------ */
/* Forms                                                               */
/* ------------------------------------------------------------------ */

/** Same fields as the live HubSpot demo form (portal 513128), so leads map 1:1 later. */
export const demoForm = {
  title: "Book your personal demo",
  subtitle: "An introduction to the iO Bonzai platform",
  fields: {
    firstName: "First name",
    lastName: "Last name",
    email: "Work email",
    country: "Country",
    interests: "I’m interested in a demo about:",
    message: "Your use case, challenge or question",
  },
  countries: ["Belgium", "Netherlands", "Denmark", "Sweden", "Other"],
  interests: [
    { value: "chat", label: "Bonzai Chat" },
    { value: "geo", label: "GEO Tracker" },
    { value: "search", label: "iO Search" },
    { value: "cms", label: "CMS Integration" },
    { value: "hubspot", label: "HubSpot Integration" },
  ],
  submit: "Book my demo",
  sending: "Sending…",
  privacy: "We use your details only to plan your demo. See our",
  privacyLink: { label: "privacy policy", href: "/privacy-policy" },
  success: {
    title: "Thank you, we’ll be in touch soon.",
    body: "Your demo request is in. Our team will contact you to plan your 30-minute walkthrough.",
  },
  error: "Something went wrong while sending. Please try again or call us directly.",
  fallback: "Online booking is not connected yet. Call us and we’ll plan your demo right away:",
};

export type DemoInterest = (typeof demoForm.interests)[number]["value"];

export const contactForm = {
  title: "Get in touch",
  lead: ["Questions about Bonzai, partnerships or press inquiries?", "Send us a message and our team will get back to you."],
  fields: { firstName: "First name", lastName: "Last name", email: "Email", message: "Message" },
  submit: "Send message",
  sending: "Sending…",
  success: { title: "Thank you, we’ll be in touch soon.", body: "Your message has been sent." },
  error: "Something went wrong while sending. Please try again or call us directly.",
  fallback: "Our contact form is not connected yet. Call us directly:",
  demoNudge: { text: "Want to see the platform?", label: "Book my demo", href: "/demo" },
  privacyLead: "Read how we handle personal data in our",
};

/** Form microcopy shared by the demo and contact forms. */
export const formCopy = {
  optional: "(optional)",
  countryPlaceholder: "Select your country",
  required: (label: string) => `Please enter your ${label.toLowerCase()}.`,
  select: (label: string) => `Please select your ${label.toLowerCase()}.`,
  email: "Please enter a valid email address, like name@company.com.",
  tooLong: (max: number) => `Please use ${max} characters or fewer.`,
  invalid: "Please check this field.",
  retry: "Try again",
};

/* ------------------------------------------------------------------ */
/* /demo page                                                          */
/* ------------------------------------------------------------------ */

export const demoPage = {
  metaTitle: "Book a personal demo",
  metaDescription:
    "Book a 30-minute demo of iO Bonzai. Explore secure, EU-hosted AI for your tools and workflows—without losing control over brand quality, cost or compliance.",
  title: "See what iO Bonzai can do for you",
  lead: "Book your personal demo and explore how your organization can move faster with AI, without losing control over brand quality, cost or compliance.",
  expectTitle: "What can you expect?",
  proofTitle: "Brands we help succeed with AI",
  /** The live /demo shows these three under proofTitle (names as in clients.logos). */
  proofLogos: ["Plopsa", "Port of Antwerp", "Miele"],
};

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export const footer = {
  tagline: "All your AI unified, secure & ready to scale",
  legal: [
    { label: "Terms & Conditions", href: "/terms-conditions" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Cookie Policy", href: "/cookie-policy" },
    { label: "Data processing agreement", href: "/bonzai-data-processing" },
  ],
  copyright: "© 2026 iO Bonzai. All rights reserved.",
  partOf: "Part of iO",
};

/* ------------------------------------------------------------------ */
/* Legal pages (verbatim markdown in content/legal/*.md)               */
/* ------------------------------------------------------------------ */

export const legalPages = {
  "privacy-policy": { title: "Privacy Policy", description: "How iO Bonzai processes personal data on the iO Bonzai website." },
  "terms-conditions": { title: "Terms & Conditions", description: "The terms of use for the iO Bonzai website and services." },
  "cookie-policy": { title: "Cookie Policy", description: "How the iO Bonzai website uses cookies and similar technologies." },
  "bonzai-data-processing": {
    title: "Data processing agreement",
    description: "The data processing agreement that governs personal data processed through the iO Bonzai services.",
  },
} as const;

export type LegalSlug = keyof typeof legalPages;

export const legalUi = {
  eyebrow: "Legal",
  back: `Back to ${site.name}`,
  toc: "On this page",
  backToTop: "Back to top",
  more: "More legal documents",
};

export const notFound = {
  title: "Page not found",
  text: "The page you’re looking for doesn’t exist or has moved.",
  home: "Back to home",
};

/** Screen-reader-only helper strings. */
export const a11y = {
  newTab: "(opens in a new tab)",
};

/* ------------------------------------------------------------------ */
/* UI strings (iobonzai-awwwards)                                      */
/* ------------------------------------------------------------------ */

/** UI-only chapter index (numbers are presentational; labels reuse existing eyebrows). */
export const chapters = [
  { n: "01", id: "problem", label: problem.eyebrow },
  { n: "02", id: "platform", label: platform.eyebrow },
  { n: "03", id: "how-it-works", label: howItWorks.eyebrow },
  { n: "04", id: "use-cases", label: useCases.eyebrow },
  { n: "05", id: "see-it", label: demoBand.title },
  { n: "06", id: "models", label: models.eyebrow },
  { n: "07", id: "why-bonzai", label: why.eyebrow },
  { n: "08", id: "security", label: security.eyebrow },
  { n: "09", id: "built-by-io", label: builtByIo.eyebrow },
  { n: "10", id: "faq", label: faq.eyebrow },
  { n: "11", id: "demo", label: finalCta.eyebrow },
] as const;

/** UI labels (no claims). Moved from hard-coded component strings + new controls. */
export const ui = {
  skip: "Skip to content",
  contents: "Contents",
  figure: "Fig.",
  menu: { label: "Menu", open: "Open menu", close: "Close menu" },
  nav: { main: "Main", mobile: "Mobile", chapters: "Chapters", footer: "Footer" },
  motion: { label: "Reduce motion", osNote: "Your device already asks for reduced motion." },
  footer: { navigate: "Navigate", contact: "Contact", legal: "Legal", io: "iO" },
  useCases: {
    region: "Use cases",
    prev: "Previous use case",
    next: "Next use case",
    counter: (i: number, n: number) => `${i} / ${n}`,
  },
  picks: {
    add: "Add to my demo",
    added: "In my demo",
    count: (n: number) => `${n} ${n === 1 ? "topic" : "topics"} selected for your demo`,
    announceAdd: (name: string) => `Added ${name} to your demo`,
    announceRemove: (name: string) => `Removed ${name} from your demo`,
  },
};
