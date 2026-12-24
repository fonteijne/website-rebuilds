import type { Visitor } from './game/rewards.ts';

export type Extra = 'bow' | 'scarf' | 'glasses' | 'hat' | 'crown' | 'flower' | 'patch' | 'bell';

export interface AlbumCat extends Visitor {
  name: string;
  bio: string;
  coat: number;
  extra?: Extra;
}

/** Het kattenalbum. De id's staan in de opslag van spelers: niet hernoemen. */
export const CATS: AlbumCat[] = [
  { id: 'moos', name: 'Moos', coat: 2, bio: 'Heeft al gegeten. Zegt van niet.' },
  { id: 'drop', name: 'Drop', coat: 1, bio: 'Onzichtbaar in het donker. Je teen weet waar hij zit.' },
  { id: 'saar', name: 'Saar', coat: 3, extra: 'flower', bio: 'Slaapt alleen op schone was.' },
  { id: 'karel', name: 'Karel', coat: 4, bio: 'Kijkt al drie uur naar een muur.' },
  { id: 'pluis', name: 'Pluis', coat: 0, bio: 'Laat overal een stukje van zichzelf achter.' },
  { id: 'truus', name: 'Truus', coat: 5, extra: 'bell', bio: 'Haar belletje waarschuwt de vogels. Helaas.' },
  { id: 'sjors', name: 'Sjors', coat: 8, bio: 'Wil naar buiten. Nee, naar binnen. Nee, naar buiten.' },
  { id: 'pekel', name: 'Pekel', coat: 7, bio: 'Bang voor komkommers, nergens anders voor.' },
  { id: 'nacho', name: 'Nacho', coat: 2, extra: 'scarf', bio: 'Zit in elke doos, ook als die te klein is.' },
  { id: 'mevrouw', name: 'Mevrouw de Vries', coat: 6, extra: 'flower', bio: 'Ontvangt alleen op afspraak.' },
  { id: 'professor', name: 'Professor Snor', coat: 4, extra: 'glasses', bio: 'Onderzoekt of glazen echt vallen. Het antwoord is ja.' },
  { id: 'kapitein', name: 'Kapitein Kras', coat: 8, extra: 'patch', bio: 'Heeft de bank veroverd.' },
  { id: 'kroket', name: 'Kroket', coat: 8, extra: 'bow', bio: 'Warm vanbinnen, krokant vanbuiten.' },
  { id: 'guus', name: 'Guus', coat: 5, extra: 'bow', bio: 'Altijd netjes gekleed, nooit uitgenodigd.' },
  { id: 'wafel', name: 'Stroopwafel', coat: 3, extra: 'scarf', bio: 'Ligt het liefst op iets warms. Je laptop bijvoorbeeld.' },
  { id: 'inspecteur', name: 'Inspecteur Poot', coat: 7, extra: 'hat', bio: 'Verdenkt iedereen van het lege bakje.' },
  { id: 'oma', name: 'Oma Bontje', coat: 0, extra: 'glasses', bio: 'Haakt een trui. Eigenlijk sloopt ze een trui.' },
  { id: 'binkie', name: 'Binkie', coat: 1, extra: 'scarf', bio: 'Rent om vier uur ’s nachts zijn rondje.' },
  { id: 'juf', name: 'Juf Jansen', coat: 3, extra: 'glasses', bio: 'Loopt over je toetsenbord en verbetert je tekst.' },
  { id: 'siem', name: 'Siem', coat: 6, extra: 'bell', bio: 'Praat de hele dag. Luistert nooit.' },
  { id: 'goochelaar', name: 'De Grote Miauwini', coat: 1, extra: 'hat', rare: true, bio: 'Laat sokken verdwijnen. Altijd één van het paar.' },
  { id: 'koningin', name: 'Koningin Miauwtje', coat: 0, extra: 'crown', rare: true, bio: 'Jij woont bij haar, niet andersom.' },
  { id: 'piraat', name: 'Roodsnor', coat: 2, extra: 'patch', rare: true, bio: 'Begraaft schatten in de kattenbak.' },
  { id: 'keizer', name: 'Keizer Kwaad', coat: 7, extra: 'crown', rare: true, bio: 'Het brein achter elke omgevallen mok.' },
];

export const catById = (id: string) => CATS.find((cat) => cat.id === id);
