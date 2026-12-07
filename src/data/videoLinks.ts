export interface TutorialVideo {
  title: string;
  channel: string;
  /** YouTube video id (11 characters). */
  videoId: string;
}

/**
 * Channels approved for tutorial video links.
 *
 * Policy: a channel is allowed only if it explains WHY a strategy works, not
 * merely WHAT the strategy is. A video that demonstrates moves without
 * justifying them does not qualify, no matter how popular the channel is.
 */
export const ALLOWED_VIDEO_CHANNELS = [
  'Numberphile',
  'Numberphile2',
  'Mathologer',
  '3Blue1Brown',
  'Owen Maitzen',
  'Stand-up Maths',
  'Tipping Point Math',
] as const;

/**
 * Curated video explainers for games, keyed by catalog game id. Every entry
 * has been checked against YouTube's oEmbed data for its title and channel.
 */
export const VIDEO_LINKS: Record<string, TutorialVideo[]> = {
  'hackenbush-br': [
    {
      title: 'Surreal Numbers (writing the first book)',
      channel: 'Numberphile',
      videoId: 'mPn2AdMH7UQ',
    },
    {
      title: 'HACKENBUSH: a window to a new world of math',
      channel: 'Owen Maitzen',
      videoId: 'ZYj4NkeGPdM',
    },
  ],
  nim: [
    {
      title: 'The Unbeatable Game from the 60s: Dr NIM',
      channel: 'Stand-up Maths',
      videoId: '9KABcmczPdg',
    },
  ],
  'hex-and-bridgit': [
    { title: 'The Joy Of Hex', channel: 'Tipping Point Math', videoId: '2MNalT1g3m8' },
  ],
  'conways-soldiers': [
    { title: 'Conway Checkers', channel: 'Numberphile', videoId: 'FtNWzlfEQgY' },
    { title: 'Conway Checkers (proof)', channel: 'Numberphile2', videoId: 'Or0uWM9bT5w' },
    {
      title: 'How did Fibonacci beat the Solitaire army?',
      channel: 'Mathologer',
      videoId: 'BMPa0FA65Fk',
    },
  ],
  'fifteen-puzzle': [
    {
      title: 'Why is this 15-Puzzle Impossible?',
      channel: 'Numberphile',
      videoId: 'YI1WqYKHi78',
    },
    {
      title: "The 15 puzzle - solving the unsolvable 19th century Rubik's square",
      channel: 'Mathologer',
      videoId: 'GXJOVoyZcXQ',
    },
  ],
  'dots-and-boxes': [
    {
      title: 'How to always win at Dots and Boxes',
      channel: 'Numberphile',
      videoId: 'KboGyIilP6k',
    },
    {
      title: 'Dots and Boxes (extra footage about bigger boards)',
      channel: 'Numberphile2',
      videoId: 'rBngUo0JTzs',
    },
  ],
  'hanoi-and-rings': [
    { title: 'Key to the Tower of Hanoi', channel: 'Numberphile', videoId: 'PGuRmqpr6Oo' },
    { title: 'Tower of Hanoi (extra)', channel: 'Numberphile2', videoId: 'KTq0KLx6cQg' },
    {
      title: 'Binary, Hanoi and Sierpinski, part 1',
      channel: '3Blue1Brown',
      videoId: '2SUvWfNJSsM',
    },
    {
      title: 'The ultimate tower of Hanoi algorithm',
      channel: 'Mathologer',
      videoId: 'MbonokcLbNo',
    },
  ],
  'game-of-life': [
    {
      title: 'Inventing Game of Life (John Conway)',
      channel: 'Numberphile',
      videoId: 'R9Plq-D1gEk',
    },
    {
      title: 'Does John Conway hate his Game of Life?',
      channel: 'Numberphile',
      videoId: 'E8kUJL04ELA',
    },
  ],
  'rubiks-cube': [
    { title: "Rubik's Cube Solvers", channel: 'Numberphile', videoId: '8542XmS98Yo' },
    { title: "God's Number and Rubik's Cube", channel: 'Numberphile', videoId: 'yF2J39Xny4Q' },
    { title: "Superflip and Rubik's Cube", channel: 'Numberphile', videoId: 'BTyzE-NDga8' },
    {
      title: "43,252,003,274,489,856,000 Rubik's Cube Combinations",
      channel: 'Numberphile',
      videoId: 'QV9k6dRQQe4',
    },
  ],
  'brussels-sprouts': [
    { title: 'Brussels Sprouts', channel: 'Numberphile', videoId: 'OAss481FfAQ' },
  ],
};

export function videoUrl(video: TutorialVideo): string {
  return `https://www.youtube.com/watch?v=${video.videoId}`;
}
