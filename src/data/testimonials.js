import saptham from '../assets/testimonials/saptham.webp';
import sapthamWhite from '../assets/testimonials/saptham-white.webp';
import greenhouse from '../assets/testimonials/greenhouse.webp';
import greenhouseWhite from '../assets/testimonials/greenhouse-white.webp';
import chips from '../assets/testimonials/chips.webp';
import chipsWhite from '../assets/testimonials/chips-white.webp';
import cie from '../assets/testimonials/cie.webp';
import cieWhite from '../assets/testimonials/cie-white.webp';

// What clients said, word for word from www.draft42.com. Don't reword a quote; wrap the part to highlight in **.
// short is the line on the homepage strip, cut from the same quote. Without one, a client is only on the About page.
// logoSize is the white logo's height on the strip, set by eye so that they all carry the same weight.
export const testimonials = [
  {
    name: 'Manohar Iyer',
    role: 'Founder and CEO',
    company: 'Saptham',
    logo: saptham,
    whiteLogo: sapthamWhite,
    logoSize: 1,
    short: 'draft42 was a **much needed shot in the arm** for Saptham…',
    quote: [
      'draft42 was a **much needed shot in the arm** for Saptham to reach out to more customers and significantly improve our brand presence and image. Shashank and Dhanush are never short of their creative ideas and a young packed talent who are willing to work at your pace.',
    ],
  },
  {
    name: 'Dileep and Lakshman',
    role: 'Team',
    company: 'Greenhouse Design Space',
    logo: greenhouse,
    whiteLogo: greenhouseWhite,
    logoSize: 0.5,
    short: 'draft42 team is young, **full of ideas, good listeners** and great at their work.',
    quote: [
      'Our brand over the last four years has been recognized for it’s aesthetics, vision and ideas. draft42 team helped us to create a promotional video for our new store and were able to translate the brand image so seamlessly! It was so well received with our clientele and family that we extended their services into creating a website and our online store!',
      'draft42 team is young, **full of ideas, good listeners** and great at their work. We totally recommend their services to anyone who needs them.',
    ],
  },
  {
    name: 'Dr. Madhura Purnaprajna',
    role: 'Professor',
    company: 'CHIPS, PES University',
    logo: chips,
    whiteLogo: chipsWhite,
    logoSize: 1.45,
    short: 'Shashank and Dhanush were **amazing to work with!**',
    quote: [
      'Shashank and Dhanush were **amazing to work with!** The website design was very appropriate and relevant to the needs in academic circles. The duo work well in capturing the requirements and bringing it out with multiple design alternatives. Needless to say, it was handled very professionally, respecting very strict timelines.',
      'My best wishes to Draft42!',
    ],
  },
  {
    name: 'Madhukar Narasimha',
    role: 'Program Manager',
    company: 'CIE, PES University',
    logo: cie,
    whiteLogo: cieWhite,
    logoSize: 1.3,
    short: 'You **always supply fresh ideas** that are apt for the particular requirement…',
    quote: [
      'It has always been a pleasure working with you! You **always supply fresh ideas** that are apt for the particular requirement; which shows that you have a great customer understanding.',
      'Almost all of CIE’s collaterals have been designed by you and these are very impressive and portray CIE the way it should - the connect with students/industry/alumni',
    ],
  },
  {
    name: 'Professor Sathya Prasad',
    role: 'Director',
    company: 'CIE, PES University',
    logo: cie,
    whiteLogo: cieWhite,
    logoSize: 1.3,
    quote: [
      'Pleased to write this testimonial for Shashank Prabhakar @ Draft42!',
      'I have known Shashank for over 2 years and over this time Shashank has created some amazing creatives for the Center for Innovation & Entrepreneurship (CIE) @ PES University.',
      'Following are some of the key strengths that Shashank brings to bear: **a flair for creativity**, enthusiasm to pick up a new project even if it’s not fully defined, self-motivation, and a can-do attitude coupled with commitment and discipline.',
      'I wish Shashank and Draft42 the very best as they start their entrepreneurial journey!',
    ],
  },
];
