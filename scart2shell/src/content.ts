// All copy for scart2shell lives here. This is a parody: every person,
// company, CVE and commit below is made up.

export const meta = {
  name: "scart2shell",
  cve: "CVE-1986-00021",
  date: "01/12/2026",
  authors: "K1ndaRetr0 & Gianni",
  org: "Euroconnector Research Bureau",
  orgShort: "ERB",
  original: "https://usb2shell.com/",
};

export const hero = {
  badges: [meta.cve, "Analogue TV · Pin 8 switching", "Physical access to the back of the TV"],
  subtitle: "Root on your CRT from a SCART Plug-In",
  lede:
    "A malicious SCART cable can make your television run a command of its choice as root. Nobody needs to press Play, tune a channel or blow on anything.",
};

export type Section = { id: string; title: string };

export const toc: Section[] = [
  { id: "tldr", title: "TL;DR" },
  { id: "why", title: "Why scart2shell?" },
  { id: "affected", title: "Who is affected" },
  { id: "check", title: "How to check your devices" },
  { id: "fix", title: "How to fix it" },
  { id: "bug", title: "The bug" },
  { id: "poc", title: "Proof of concept" },
  { id: "timeline", title: "Timeline" },
  { id: "credits", title: "Credits" },
  { id: "references", title: "References" },
];

export const tldr: string[] = [
  "A stack out-of-bounds bug in the pin 8 “slow switching” handler, scart_aspect_switch(). It is reached automatically when the TV sees voltage on pin 8 and jumps to AV.",
  "Affected: every television, VCR and set-top box with a SCART socket made between 1977 and roughly 2009.",
  "Fixed in: nothing. They stopped making them.",
  "The bug leaks up to 64 lines of Teletext page 888 and overwrites one pixel of the on-screen volume bar.",
  "Root execution was shown on a stock 28-inch 100 Hz widescreen CRT that was found in an attic. It had Kinescope ASLR enabled.",
  "The attacker needs brief physical access to the back of the TV. Nobody has had that since 1998 because of the dust.",
  "To mitigate: unplug the SCART cable, or keep the TV wedged into the wall unit like everyone else.",
];

export const why = {
  intro:
    "This year every protocol got a 2shell: PHP2Shell, Java4Shell, wp2shell, KindaRails2Shell and, last week, usb2shell. We checked the back of our TV and found a 21-pin connector that has never been audited. Not once. In 49 years.",
  exposedIntro: "SCART sockets are still out there, quietly listening on pin 8:",
  exposed: [
    "CRT televisions in grandparents’ living rooms",
    "VCRs that still blink 12:00",
    "DVD recorders with a half-finished Eurovision recording",
    "Hotel TVs from the year the hotel last renovated",
    "Retro game consoles on RGB cables (yes, that one)",
    "The TV in the dentist’s waiting room",
    "Satellite receivers bolted to the ceiling of a snack bar",
  ],
};

export const affected = {
  intro: "A device is affected when all three are true:",
  conditions: [
    "It has a SCART socket. If it is heavier than you, it has a SCART socket.",
    "Automatic AV switching on pin 8 is enabled. It is always enabled. There is no menu for it.",
    "Somebody can reach behind it, which on a CRT usually means moving 45 kg of glass.",
  ],
  tableHead: ["Device class", "First fixed release"],
  table: [
    ["4:3 CRT television", "None (end of life, 2007)"],
    ["16:9 widescreen CRT", "None (end of life, 2008)"],
    ["VCR", "“Fixed” by HDMI, which nobody asked us about"],
    ["DVD recorder", "Partially fixed by streaming"],
    ["Early plasma screen", "Fixed in HDMI 1.3, where it became a different problem"],
  ],
  note:
    "Projectors in school gyms reach the vulnerable code, but on the units we checked the lamp burns out before the exploit finishes.",
};

export const check = {
  intro: "Download the checker, read it, and only then run it. It does not touch your TV. Nothing can touch your TV.",
  commands: [
    "curl -O {origin}/tools/scart2shell-check.sh",
    "less scart2shell-check.sh",
    "sh scart2shell-check.sh",
  ],
  scriptPath: "/tools/scart2shell-check.sh",
  note:
    "Vendors may have backported the fix without telling anyone, usually by pushing the TV so close to the wall that the socket can’t be reached.",
};

export const fix = {
  intro: "Upgrade to HDMI. This removes scart2shell and introduces HDMI-CEC, which lets your soundbar turn off your neighbour’s TV. See hdmi2shell, coming 2027.",
  backport: "If you cannot upgrade, backport upstream commit gaffa-7a9e, a single strip of tape across the socket.",
  mitigations: [
    "Set the AV input to manual. If the TV has no menu for this, stand next to it and press AV back.",
    "Don’t auto-load the VCR. Leave the tape half out, like a warning.",
    "Use SCARTGuard, a cardboard box, available at any supermarket.",
  ],
};

export const bug = {
  intro: [
    "SCART pin 8 tells the TV what to do: 0 V means stay on the tuner, 6 V means switch to AV in 16:9, 12 V means switch to AV in 4:3. The TV firmware reads this voltage and uses it as a length.",
    "scart_aspect_switch() copies a Teletext page into a 64-byte stack buffer, with a length that comes straight from the voltage on the pin. A cable that puts 12 V on pin 8 asks for 192 bytes.",
  ],
  code: `static int scart_aspect_switch(struct crt *tv)
{
        u8 buf[64];
        int volts = pin8_read_voltage(tv);   /* 0, 6 or 12. Trust me. */

        /* copy the subtitle cache so the OSD can redraw */
        memcpy(buf, teletext_page(tv, 888), volts * 16);

        if (volts >= 6)
                tv->input = INPUT_AV1;       /* no auth, it's a cable */

        return osd_redraw(tv, buf);
}`,
  outro:
    "Nobody noticed, because the buffer overflows into the code that draws the volume bar, and nobody has looked at a volume bar since the remote got lost.",
};

export const poc = [
  "We built a malicious SCART cable from an RGB lead, a microcontroller and a 9 V battery taped to pin 8. The target was a stock 28-inch 100 Hz widescreen CRT with unknown firmware. Nobody has ever updated it, and nobody knows how.",
  "Kinescope ASLR (KASLR) was broken by watching which corner of the screen is slightly greener after degaussing.",
  "The exploit is probabilistic. It works about one in three times. When it fails, the TV makes a 15.7 kHz whine that only people under 25 can hear, so nobody notices.",
  "A successful run drops a root shell on the Teletext screen, page 100. Typing is done by sending colour-key presses in Morse code.",
];

export const timeline: [string, string][] = [
  ["1977", "SCART designed in France. No threat model was written down, or it was, in French."],
  ["1980", "SCART sockets required on new TVs sold in France. Pin 8 trusted by everyone."],
  ["2026-08-26", "Bug found while looking for the Christmas decorations in the attic."],
  ["2026-08-28", "Root on real hardware. Our living room smells of warm dust."],
  ["2026-09-02", "Tried to report privately. The vendor was dissolved in 2003."],
  ["2026-09-04", "Patch sent to the last known address, by fax."],
  ["2026-09-09", "Fax still sending."],
  ["2026-09-25", "CVE reserved (in our own notebook)."],
  ["2026-11-30", "usb2shell is published. We panic and finish this page."],
  ["2026-12-01", "Publication."],
];

export const credits = [
  "First reported in 1994, in a user manual, page 47, under “Troubleshooting: the picture switches by itself”. The advice was to “contact your dealer”.",
  `${meta.orgShort} found it again, independently, and wrote the exploit chain, mostly with a screwdriver.`,
];

export const about = {
  title: `About ${meta.org}`,
  tagline: "Our day job: untangling the cables behind TV cabinets.",
  body: `The ${meta.org} (${meta.orgShort}) is a made-up team of people who still own a SCART-to-RCA adapter and are not sure why. Roots in living rooms and in the boxes marked “cables, misc”.`,
};

export const references: { label: string; href?: string }[] = [
  { label: "usb2shell, the real advisory this page parodies", href: meta.original },
  { label: "SCART on Wikipedia", href: "https://en.wikipedia.org/wiki/SCART" },
  { label: "EN 50049-1, the actual SCART standard (pin 8 is real, the bug is not)" },
  { label: "The 1994 user manual, page 47 (lost, somewhere in the attic)" },
];

export const disclaimer =
  "This is a parody. There is no CVE-1986-00021, no ERB and no exploit. It is not affiliated with usb2shell.com or its authors. For the real (and serious) Linux USB advisory, see usb2shell.com.";
