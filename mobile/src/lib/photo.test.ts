import { afterEach, describe, expect, test, vi } from 'vitest';

import { resizeToJpeg, scaledSize } from './photo';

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

describe('resizeToJpeg', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test('paints a white background first, so transparent PNGs do not turn black', async () => {
    const calls: string[] = [];
    const context = {
      set fillStyle(value: string) {
        calls.push(`fillStyle ${value}`);
      },
      fillRect: vi.fn(() => calls.push('fillRect')),
      drawImage: vi.fn(() => calls.push('drawImage')),
    };
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => context,
      toDataURL: vi.fn(() => 'data:image/jpeg;base64,X'),
    };
    vi.spyOn(document, 'createElement').mockReturnValue(canvas as never);
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 2000;
        naturalHeight = 1000;
        onload?: () => void;
        set src(_value: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );

    await expect(resizeToJpeg('blob:x')).resolves.toBe('data:image/jpeg;base64,X');

    expect(calls).toEqual(['fillStyle #ffffff', 'fillRect', 'drawImage']);
    expect([canvas.width, canvas.height]).toEqual([1024, 512]);
    expect(canvas.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.7);
  });
});
