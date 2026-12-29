import pesUniversityLogo from '../assets/logos/pes-university.webp';
import pesUniversityLeft from '../assets/work/pes-university-left.webp';
import pesUniversityRight from '../assets/work/pes-university-right.webp';
import pesUniversityFront from '../assets/work/pes-university-front.webp';
import akshayakalpaOrganicLogo from '../assets/logos/akshayakalpa-organic.webp';
import akshayakalpaOrganicLeft from '../assets/work/akshayakalpa-organic-left.webp';
import akshayakalpaOrganicRight from '../assets/work/akshayakalpa-organic-right.webp';
import akshayakalpaOrganicFront from '../assets/work/akshayakalpa-organic-front.webp';
import suryaEyeLogo from '../assets/logos/surya-eye.webp';
import suryaEyeLeft from '../assets/work/surya-eye-left.webp';
import suryaEyeRight from '../assets/work/surya-eye-right.webp';
import suryaEyeFront from '../assets/work/surya-eye-front.webp';
import roadoLogo from '../assets/logos/roado.webp';
import roadoLeft from '../assets/work/roado-left.webp';
import roadoRight from '../assets/work/roado-right.webp';
import roadoFront from '../assets/work/roado-front.webp';
import sapthamLogo from '../assets/logos/saptham.webp';
import sapthamLeft from '../assets/work/saptham-left.webp';
import sapthamRight from '../assets/work/saptham-right.webp';
import sapthamFront from '../assets/work/saptham-front.webp';
import fourGoodAiLogo from '../assets/logos/4good-ai.webp';
import fourGoodAiLeft from '../assets/work/4good-ai-left.webp';
import fourGoodAiRight from '../assets/work/4good-ai-right.webp';
import fourGoodAiFront from '../assets/work/4good-ai-front.webp';
import kaadooLogo from '../assets/logos/kaadoo.webp';
import kaadooLeft from '../assets/work/kaadoo-left.webp';
import kaadooRight from '../assets/work/kaadoo-right.webp';
import kaadooFront from '../assets/work/kaadoo-front.webp';
import kaadooTrailsLogo from '../assets/logos/kaadoo-trails.webp';
import kaadooTrailsLeft from '../assets/work/kaadoo-trails-left.webp';
import kaadooTrailsRight from '../assets/work/kaadoo-trails-right.webp';
import kaadooTrailsFront from '../assets/work/kaadoo-trails-front.webp';
import suppLyLogo from '../assets/logos/supp-ly.webp';
import suppLyLeft from '../assets/work/supp-ly-left.webp';
import suppLyRight from '../assets/work/supp-ly-right.webp';
import suppLyFront from '../assets/work/supp-ly-front.webp';
import kursiLogo from '../assets/logos/kursi.webp';
import kursiLeft from '../assets/work/kursi-left.webp';
import kursiRight from '../assets/work/kursi-right.webp';
import kursiFront from '../assets/work/kursi-front.webp';
import greenhouseLogo from '../assets/logos/greenhouse.webp';
import greenhouseLeft from '../assets/work/greenhouse-left.webp';
import greenhouseRight from '../assets/work/greenhouse-right.webp';
import greenhouseFront from '../assets/work/greenhouse-front.webp';

/* One entry per folder in the Work section, in order. The logos also appear on the About page.
   work: the three pieces inside the folder (left, right, front) and the file type shown on each: doc, html, jpg, pdf, png, svg, video.
   The pieces, file types and descriptions are placeholders until the final ones arrive. */
export const projects = [
  {
    name: 'PES University',
    about:
      'The Centre for Innovation and Entrepreneurship at PES University inspires students to start up. We designed its graphics, presentations, banners and infographics.',
    logo: { src: pesUniversityLogo, width: 257, height: 119 },
    work: [
      { src: pesUniversityLeft, type: 'svg' },
      { src: pesUniversityRight, type: 'png' },
      { src: pesUniversityFront, type: 'pdf' },
    ],
  },
  {
    name: 'Akshayakalpa Organic',
    about:
      'A farmer entrepreneurship initiative that helps young farmers set up profitable dairy farms. We made graphic design, videos, print and creative content.',
    logo: { src: akshayakalpaOrganicLogo, width: 304, height: 102 },
    work: [
      { src: akshayakalpaOrganicLeft, type: 'doc' },
      { src: akshayakalpaOrganicRight, type: 'jpg' },
      { src: akshayakalpaOrganicFront, type: 'png' },
    ],
  },
  {
    name: 'Surya Eye',
    about:
      'One of Mumbai’s most trusted super-specialty eye hospitals. We designed its walls, graphics, print and ads.',
    logo: { src: suryaEyeLogo, width: 244, height: 72 },
    work: [
      { src: suryaEyeLeft, type: 'pdf' },
      { src: suryaEyeRight, type: 'jpg' },
      { src: suryaEyeFront, type: 'svg' },
    ],
  },
  {
    name: 'RoaDo',
    about:
      'RoaDo helps businesses digitise their logistics, with trip management and tracking. We made user experience explainer videos and marketing content.',
    logo: { src: roadoLogo, width: 143, height: 161 },
    work: [
      { src: roadoLeft, type: 'png' },
      { src: roadoRight, type: 'html' },
      { src: roadoFront, type: 'video' },
    ],
  },
  {
    name: 'Saptham',
    about:
      'A maker of wood-pressed and cold-pressed oils. We made graphic design, e-commerce infographics, award presentations, marketing videos and print.',
    logo: { src: sapthamLogo, width: 221, height: 142 },
    work: [
      { src: sapthamLeft, type: 'pdf' },
      { src: sapthamRight, type: 'png' },
      { src: sapthamFront, type: 'jpg' },
    ],
  },
  {
    name: '4good.ai',
    about:
      'AI solutions for healthcare, education, defence and other sectors that matter to society. We made the logo, graphics, print, UI and videos.',
    logo: { src: fourGoodAiLogo, width: 219, height: 123 },
    work: [
      { src: fourGoodAiLeft, type: 'png' },
      { src: fourGoodAiRight, type: 'html' },
      { src: fourGoodAiFront, type: 'jpg' },
    ],
  },
  {
    name: 'Kaadoo',
    about:
      'Wildlife-themed board games, rooted in nature conservation and made in India. We made graphic design, videos, print, messaging and content.',
    logo: { src: kaadooLogo, width: 218, height: 137 },
    work: [
      { src: kaadooLeft, type: 'svg' },
      { src: kaadooRight, type: 'pdf' },
      { src: kaadooFront, type: 'png' },
    ],
  },
  {
    name: 'Kaadoo Trails',
    about:
      'Guided wildlife and nature trails that connect people with the outdoors. We made the logo, brand identity, graphic design, brochures and website.',
    logo: { src: kaadooTrailsLogo, width: 200, height: 143 },
    work: [
      { src: kaadooTrailsLeft, type: 'jpg' },
      { src: kaadooTrailsRight, type: 'png' },
      { src: kaadooTrailsFront, type: 'pdf' },
    ],
  },
  {
    name: 'Supp-ly',
    about:
      'A marketplace for construction products that bridges supply chain gaps in the industry. We made the logo, website, graphic design, campaigns, flyers and brochures.',
    logo: { src: suppLyLogo, width: 153, height: 142 },
    work: [
      { src: suppLyLeft, type: 'pdf' },
      { src: suppLyRight, type: 'png' },
      { src: suppLyFront, type: 'svg' },
    ],
  },
  {
    name: 'Kursi',
    about:
      'A bespoke teak furniture store in Indiranagar, Bangalore. We made the logo, graphic design, photography and prints.',
    logo: { src: kursiLogo, width: 226, height: 90 },
    work: [
      { src: kursiLeft, type: 'jpg' },
      { src: kursiRight, type: 'png' },
      { src: kursiFront, type: 'pdf' },
    ],
  },
  {
    name: 'Greenhouse',
    about:
      'A garden store on a coconut farm in south Bengaluru, for handmade and sustainable things. We made the website, online store, video, product shoot and graphic design.',
    logo: { src: greenhouseLogo, width: 304, height: 40 },
    work: [
      { src: greenhouseLeft, type: 'html' },
      { src: greenhouseRight, type: 'png' },
      { src: greenhouseFront, type: 'jpg' },
    ],
  },
];
