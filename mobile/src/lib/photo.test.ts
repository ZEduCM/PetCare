import { describe, expect, test } from 'vitest';

import { scaledSize } from './photo';

describe('scaledSize', () => {
  test('shrinks a landscape photo to 1024 px wide', () => {
    expect(scaledSize(4000, 3000)).toEqual({ width: 1024, height: 768 });
  });

  test('shrinks a portrait photo to 1024 px tall', () => {
    expect(scaledSize(3000, 4000)).toEqual({ width: 768, height: 1024 });
  });

  test('keeps photos that already fit', () => {
    expect(scaledSize(800, 600)).toEqual({ width: 800, height: 600 });
    expect(scaledSize(1024, 1024)).toEqual({ width: 1024, height: 1024 });
  });
});
