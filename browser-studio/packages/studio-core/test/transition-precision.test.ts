import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { addClip, exportEditBundle, keep, newEdit, readEditBundle, setTransition, transitionLimit } from '../src/index.ts';

it('can share a cross-fade limited by a fractional millisecond video duration', async () => {
  const assetId = await keep(new Blob(['video'], { type: 'video/mp4' }));
  const video = { name: 'Video', kind: 'video' as const, assetId, full: 0.416667, length: 0.416667 };
  const pair = addClip(addClip(newEdit(), video), { ...video, full: 2, length: 2 });
  const edit = setTransition(pair, 0, 'fade');
  const copy = await (await readEditBundle(await exportEditBundle(edit))).importCopy();
  expect(transitionLimit(pair, 0)).toBe(0.416);
  expect(copy.clips[0]!.transition?.length).toBe(0.416);
  expect(copy.clips[1]!.start).toBe(0.001);
});
