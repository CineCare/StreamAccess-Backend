import { NotFoundException } from '@nestjs/common';
import { MoviesService } from '../../../movies/movies.service';
import { editAvatarFileName, editMovieFileName } from '../fileUpload';

jest.mock('../../../prisma/prisma.service');

describe('fileUpload', () => {
  it('should prepare a movie file upload', async () => {
    const params = {
      req: {
        body: {
          title: 'some movie title',
        },
        route: {
          stack: [
            {
              method: 'post',
            },
          ],
        },
      },
      file: {
        originalname: 'somefile.mp4',
      },
      callback: jest.fn(),
    };

    editMovieFileName(params.req, params.file, params.callback);
    expect(params.callback).toHaveBeenCalledWith(null, 'some_movie_title.mp4');
  });

  it('should prepare a user avatar file upload', async () => {
    const params = {
      file: {
        originalname: 'somefile.png',
      },
      callback: jest.fn(),
    };

    editAvatarFileName(null, params.file, params.callback);
    expect(params.callback).toHaveBeenCalledWith(null, 'somefile.png');
  });

  describe('when updating a movie without a new title', () => {
    const file = { originalname: 'poster.png' };
    const request = (url: string) => ({
      url,
      body: {},
      route: { stack: [{ method: 'put' }] },
    });

    it('should name the file after the current title', async () => {
      const getOne = jest
        .spyOn(MoviesService.prototype, 'getOne')
        .mockResolvedValue({ title: 'some movie' } as never);
      const callback = jest.fn();
      await editMovieFileName(request('/movies/12'), file, callback);
      expect(getOne).toHaveBeenCalledWith(12);
      expect(callback).toHaveBeenCalledWith(null, 'some_movie.png');
    });

    it('should refuse the file if the movie does not exist', async () => {
      const error = new NotFoundException();
      jest.spyOn(MoviesService.prototype, 'getOne').mockRejectedValue(error);
      const callback = jest.fn();
      await editMovieFileName(request('/movies/99'), file, callback);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(error, false);
    });
  });

  it('should refuse a new movie without a title', async () => {
    const callback = jest.fn();
    await editMovieFileName(
      { body: {}, route: { stack: [{ method: 'post' }] } },
      { originalname: 'poster.png' },
      callback,
    );
    expect(callback).toHaveBeenCalledWith(new Error('No title found'), false);
  });
});
