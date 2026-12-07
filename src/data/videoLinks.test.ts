import { describe, expect, test } from 'bun:test';
import { GAME_BY_ID } from './catalog';
import { ALL_TUTORIALS } from './tutorials';
import { ALLOWED_VIDEO_CHANNELS, VIDEO_LINKS, videoUrl } from './videoLinks';

const allowed = new Set<string>(ALLOWED_VIDEO_CHANNELS);

describe('tutorial video links', () => {
  test('every game exists and every channel is on the allow list', () => {
    for (const [gameId, videos] of Object.entries(VIDEO_LINKS)) {
      expect(GAME_BY_ID[gameId]).toBeDefined();
      expect(ALL_TUTORIALS[gameId]).toBeDefined();
      for (const video of videos) {
        expect(`${video.channel} in ${gameId}: ${allowed.has(video.channel)}`).toBe(
          `${video.channel} in ${gameId}: true`
        );
        expect(video.title.trim().length).toBeGreaterThan(0);
      }
    }
  });

  test('video ids are valid and never duplicated', () => {
    const seen = new Set<string>();
    for (const videos of Object.values(VIDEO_LINKS)) {
      for (const video of videos) {
        expect(video.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(seen.has(video.videoId)).toBe(false);
        seen.add(video.videoId);
      }
    }
  });

  test('builds canonical YouTube URLs', () => {
    expect(videoUrl({ title: 'x', channel: 'Numberphile', videoId: 'FtNWzlfEQgY' })).toBe(
      'https://www.youtube.com/watch?v=FtNWzlfEQgY'
    );
  });

  test('covers several games, including the Conway’s Soldiers explainer', () => {
    expect(Object.keys(VIDEO_LINKS).length).toBeGreaterThanOrEqual(8);
    const soldiers = VIDEO_LINKS['conways-soldiers'] ?? [];
    expect(soldiers.some((v) => v.videoId === 'FtNWzlfEQgY' && v.channel === 'Numberphile')).toBe(
      true
    );
    const total = Object.values(VIDEO_LINKS).reduce((n, v) => n + v.length, 0);
    expect(total).toBeGreaterThanOrEqual(18);
  });
});
