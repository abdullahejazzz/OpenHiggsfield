import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { addClip, changeClip, exportEditBundle, keep, newEdit, readEditBundle, splitAt, syncAnimatic } from '../src/index.ts';

it('can share a split shot whose delayed sound is temporarily outside the picture', async () => {
  const image = await keep(new Blob(['frame'], { type: 'image/png' }));
  const audio = await keep(new Blob(['voice'], { type: 'audio/wav' }));
  const frame = addClip(newEdit(), { kind: 'image', name: 'Still', assetId: image, full: 3, length: 3 });
  const shotId = frame.clips[0]!.id;
  const edit = addClip(frame, { kind: 'audio', name: 'Voice', assetId: audio, full: 4, length: 4, follow: { shotId, delay: 2.5 } });
  const shorter = changeClip(edit, shotId, { length: 2 });
  const cut = splitAt(shorter, shotId, 1);
  expect(cut.clips).toHaveLength(2);
  expect(cut.sounds[0]).toMatchObject({ start: 2, length: 0 });
  const copy = await (await readEditBundle(await exportEditBundle(cut))).importCopy();
  expect(copy.sounds[0]).toMatchObject({ start: 2, length: 0 });
  const longer = changeClip(copy, copy.clips[1]!.id, { length: 3 });
  expect(longer.sounds[0]).toMatchObject({ start: 2.5, length: 1.5 });

  const audible = splitAt(syncAnimatic(edit), shotId, 1);
  expect(audible.sounds[0]).toMatchObject({ start: 2.5, length: 0.5 });
  expect(audible.sounds[0]!.follow).toBeUndefined();
});
