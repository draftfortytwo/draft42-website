import {
  BookOpenTextIcon,
  ChalkboardTeacherIcon,
  DeviceMobileIcon,
  FilmSlateIcon,
  PaintBrushIcon,
  SealCheckIcon,
} from '@phosphor-icons/react';
import fourGoodLogo from '../assets/projects/4good-ai-logo.webp';
import fourGoodHoodie from '../assets/projects/4good-ai-hoodie.webp';
import fourGoodBook from '../assets/projects/4good-ai-book.webp';
import fourGoodHands from '../assets/projects/4good-ai-hands.webp';
import fourGoodPhones from '../assets/projects/4good-ai-phones.webp';
import fourGoodLaptop from '../assets/projects/4good-ai-laptop.webp';

// "4good.ai" becomes "4good-ai". The addresses of the project pages are made of these.
export const slugOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/* The detailed project pages, by slug. A project without an entry here has no page yet, and its folder only comes
   to the middle when clicked.
   tint: the pale colour behind the cover and behind pictures on white.
   work, more: the pieces before and after the quote. size: "wide" fills the row; two without it share one. A piece with
   cutout sits on the tint. */
export const projectPages = {
  '4good-ai': {
    tint: '#e6f3fa',
    mark: { src: fourGoodLogo, width: 1100, height: 1171 },
    intro: '4good.ai builds AI for healthcare, education, defence and other sectors that matter to society.',
    types: [
      { name: 'Logo', Icon: SealCheckIcon },
      { name: 'Graphics', Icon: PaintBrushIcon },
      { name: 'Print', Icon: BookOpenTextIcon },
      { name: 'UI', Icon: DeviceMobileIcon },
      { name: 'Videos', Icon: FilmSlateIcon },
      { name: 'Teaching', Icon: ChalkboardTeacherIcon },
    ],
    sectors: ['Healthcare', 'Education', 'Defence'],
    // Draft: written from the work itself, to be replaced with the real story.
    approach: {
      lead: 'AI is easy to make impressive and hard to make friendly. We started with the good, and let the technology follow.',
      text: [
        'The name already says what the company is for, so the mark had to say it too. From there, everything kept to the same few things: a deep blue, a pale blue, and plenty of white.',
        'Where the subject gets technical, the pictures stay human. A hand, an elephant, a page you can hold.',
      ],
    },
    work: [
      {
        src: fourGoodLogo,
        width: 1100,
        height: 1171,
        cutout: true,
        name: 'The logo',
        text: 'A 4 that leans into a G, so the name can be read in one mark.',
        alt: 'The 4good.ai logo: a dark blue 4 over a pale blue letter G',
      },
      {
        src: fourGoodHoodie,
        width: 920,
        height: 1180,
        cutout: true,
        name: 'The hoodie',
        text: 'The same mark, small enough to wear.',
        alt: 'A navy hoodie with the 4good.ai logo on the chest',
      },
      {
        src: fourGoodBook,
        width: 1800,
        height: 1326,
        size: 'wide',
        name: 'Reaching Out to the Unknown',
        text: 'A book on artificial intelligence for PES University. The elephant on the cover is filled with ones and zeros.',
        alt: 'A white book with an elephant on its cover, titled Reaching Out to the Unknown',
      },
    ],
    // A client quote goes here: { text, name, role }. Until there is one, the company's own motto.
    words: { text: 'Technology for the good of humanity', name: 'The 4good.ai motto' },
    more: [
      {
        src: fourGoodHands,
        width: 2000,
        height: 1333,
        size: 'wide',
        name: 'From one hand to another',
        text: 'The PES University site on a phone, held between a person and a machine.',
        alt: 'A human hand and a robot hand holding one phone that shows the PES University site',
      },
      {
        src: fourGoodPhones,
        width: 1800,
        height: 1200,
        name: 'Phone screens',
        text: 'Academics, faculty and placements, each on its own screen.',
        alt: 'Eight phones showing pages of the PES University site',
      },
      {
        src: fourGoodLaptop,
        width: 1638,
        height: 1336,
        name: 'The spirit of PESU',
        text: 'The university in six letters, each with a fact of its own.',
        alt: 'A laptop showing The Spirit of PESU, spelled out on six coloured cards',
      },
    ],
  },
};
