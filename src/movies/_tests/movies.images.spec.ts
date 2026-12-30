import { NotFoundException } from '@nestjs/common';
import { basename } from 'path';
import { prismaMock } from '../../_tests/prismaMock';
import { PrismaService } from '../../prisma/prisma.service';
import { MoviesService } from '../movies.service';

const nodeFs = jest.requireActual<typeof import('fs')>('fs');

describe('MoviesService images', () => {
  const service = new MoviesService(prismaMock as unknown as PrismaService);
  const tag = { label: 'new', icon: 'icon' };
  let unlink: jest.SpyInstance;

  beforeEach(() => {
    // Aucun vrai fichier n'est supprimé
    unlink = jest.spyOn(nodeFs, 'unlinkSync').mockImplementation(() => null);
    jest.spyOn(console, 'error').mockImplementation(() => null);
  });

  afterEach(() => jest.restoreAllMocks());

  const withImage = (image: string | null) =>
    prismaMock.movie.findUnique.mockResolvedValue({ image } as never);

  it('should replace the old image when updating a movie', async () => {
    withImage('old.jpg');
    await service.update(1, { image: 'new.jpg' });
    expect(basename(unlink.mock.calls[0][0])).toBe('old.jpg');
    expect(prismaMock.movie.update.mock.calls[0][0].data.image).toBe('new.jpg');
  });

  it('should not delete anything if the movie had no image', async () => {
    withImage(null);
    await service.update(1, { image: 'new.jpg' });
    await service.delete(1);
    expect(unlink).not.toHaveBeenCalled();
  });

  it('should still update and delete the movie if its image is missing', async () => {
    withImage('old.jpg');
    unlink.mockImplementation(() => {
      throw new Error('ENOENT');
    });
    await service.update(1, { image: 'new.jpg' });
    await service.delete(1);
    expect(prismaMock.movie.update).toHaveBeenCalledTimes(1);
    expect(prismaMock.movie.delete).toHaveBeenCalledTimes(1);
  });

  it('should delete the image with the movie', async () => {
    withImage('old.jpg');
    await service.delete(1);
    expect(basename(unlink.mock.calls[0][0])).toBe('old.jpg');
  });

  it('should update a tag', async () => {
    prismaMock.movieTag.update.mockResolvedValue({ id: 1, ...tag });
    expect(await service.updateTag(1, tag)).toEqual({ id: 1, ...tag });
  });

  it('should fail updating a tag that is not found', async () => {
    prismaMock.movieTag.update.mockRejectedValue({ code: 'P2025' });
    await expect(service.updateTag(1, tag)).rejects.toThrow(NotFoundException);
  });
});
