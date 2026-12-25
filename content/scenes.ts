import type { Both } from './site'

/**
 * The words of the five scenes. A banner is the scene's loud line, printed in Hindi; its English is read out to
 * people who cannot see it. A description is one sentence saying what the picture shows.
 *
 * Every line here is either a fact Diksha gave or a line she approved. Koustubh reads the Hindi before launch.
 */
export const scenes = {
  pour: {
    banner: { hi: 'सीधा डालो', en: 'Pour it straight' } satisfies Both,
    slip: {
      title: 'Bhujia that pours.',
      body: 'One hand, straight onto the plate or into your mouth. No spoon, no oily fingers.',
      hi: 'एक हाथ से, सीधे थाली में।',
    },
    tag: 'Sameer',
    description:
      'A tiger in a pink turban lies back on a cushion and pours bhujia from a can straight into its mouth, under a banner.',
  },
  bikaner: {
    banner: { hi: 'बीकानेर में बनी', en: 'Made in Bikaner' } satisfies Both,
    slip: { title: 'Made in Bikaner.', body: 'Our bhujia is fried in Bikaner.' },
    stamp: { top: 'MADE IN BIKANER', mid: 'बीकानेर' },
    description:
      'A wide empty desert sky. A large sun with a moustache rises behind a dune, a small camel carries three cans towards it, and a pan of bhujia sits on a flame.',
  },
  road: {
    banner: { hi: 'निकालो मत', en: 'Do not take it out' } satisfies Both,
    slip: { title: 'Leave it in.', body: 'No bowl, no spoon. Tip the can and pour.', hi: 'कटोरी नहीं, चम्मच नहीं।' },
    tag: 'Koustubh',
    description:
      'One large face in a striped turban fills the scene. Its moustache is made of bhujia and runs most of the way across, with small cans standing along it and a banner tied across the turban.',
  },
  rain: {
    banner: { hi: 'तीन स्वाद', en: 'Three flavours' } satisfies Both,
    tag: 'Deepanshu',
    hint: 'Tap a can',
    description:
      'Bhujia falls like rain from a band of dark cloud over a pink city. A man holds an upturned umbrella full of bhujia beside a peacock, and three cans stand on a stall.',
  },
  table: {
    description:
      'Night. A large steel plate of bhujia, with the last strands of the rain falling onto it.',
  },
} as const
