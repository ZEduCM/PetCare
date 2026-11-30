import { Camera } from '@capacitor/camera';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { resizeToJpeg } from '../lib/photo';

import { pickPhoto } from './camera';

vi.mock('@capacitor/camera', () => ({
  Camera: { takePhoto: vi.fn(), chooseFromGallery: vi.fn() },
  MediaTypeSelection: { Photo: 0, Video: 1, All: 2 },
}));
vi.mock('../lib/photo', () => ({ resizeToJpeg: vi.fn(async () => 'data:image/jpeg;base64,R') }));

const camera = vi.mocked(Camera);

afterEach(() => {
  vi.clearAllMocks();
});

describe('pickPhoto', () => {
  test('returns the resized gallery photo', async () => {
    camera.chooseFromGallery.mockResolvedValue({ results: [{ webPath: 'blob:x' }] } as never);

    await expect(pickPhoto('gallery')).resolves.toBe('data:image/jpeg;base64,R');
    expect(resizeToJpeg).toHaveBeenCalledWith('blob:x');
  });

  test('uses takePhoto for the camera', async () => {
    camera.takePhoto.mockResolvedValue({ webPath: 'blob:y' } as never);

    await expect(pickPhoto('camera')).resolves.toBe('data:image/jpeg;base64,R');
    expect(resizeToJpeg).toHaveBeenCalledWith('blob:y');
    expect(camera.chooseFromGallery).not.toHaveBeenCalled();
  });

  test('returns null when the gallery is closed empty', async () => {
    camera.chooseFromGallery.mockResolvedValue({ results: [] } as never);

    await expect(pickPhoto('gallery')).resolves.toBeNull();
    expect(resizeToJpeg).not.toHaveBeenCalled();
  });

  test.each([
    Object.assign(new Error('canceled'), { code: 'OS-PLUG-CAMR-0006' }),
    new Error('User cancelled photos app'),
  ])('returns null when the user cancels (%s)', async (error) => {
    camera.takePhoto.mockRejectedValue(error);

    await expect(pickPhoto('camera')).resolves.toBeNull();
  });

  test('returns null when the user closes the Android gallery (OS-PLUG-CAMR-0020)', async () => {
    camera.chooseFromGallery.mockRejectedValue(
      Object.assign(new Error('No media selected'), { code: 'OS-PLUG-CAMR-0020' }),
    );

    await expect(pickPhoto('gallery')).resolves.toBeNull();
  });

  test('explains a denied camera', async () => {
    camera.takePhoto.mockRejectedValue(Object.assign(new Error('denied'), { code: 'OS-PLUG-CAMR-0003' }));

    await expect(pickPhoto('camera')).rejects.toThrow('Permita o acesso à câmera nas configurações do aparelho.');
  });

  test('explains denied photos', async () => {
    camera.chooseFromGallery.mockRejectedValue(Object.assign(new Error('denied'), { code: 'OS-PLUG-CAMR-0005' }));

    await expect(pickPhoto('gallery')).rejects.toThrow('Permita o acesso às fotos nas configurações do aparelho.');
  });

  test('explains any other failure', async () => {
    camera.chooseFromGallery.mockRejectedValue(new Error('boom'));

    await expect(pickPhoto('gallery')).rejects.toThrow('Não foi possível abrir a câmera ou a galeria.');
  });
});
