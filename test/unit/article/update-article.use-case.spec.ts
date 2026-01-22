import {
  UpdateArticleCommand,
  UpdateArticleUseCase,
} from '../../../src/modules/article/application/use-case/update-article.use-case';
import { ArticleRepository } from '../../../src/modules/article/infrastructure/article.repository';
import { RedisCacheService } from '../../../src/modules/redis/application/redis.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource, EntityManager } from 'typeorm';
import { ArticleEntity } from '../../../src/modules/article/domain/article.entity';

describe('UpdateArticleUseCase', () => {
  let useCase: UpdateArticleUseCase;
  let articleRepository: jest.Mocked<ArticleRepository>;
  let cacheService: jest.Mocked<RedisCacheService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateArticleUseCase,
        {
          provide: DataSource,
          useValue: {
            transaction: jest.fn(
              (cb: (mgr: Partial<EntityManager>) => Promise<any>) => cb({}),
            ),
          },
        },
        {
          provide: ArticleRepository,
          useValue: { findOneById: jest.fn(), save: jest.fn() },
        },
        {
          provide: RedisCacheService,
          useValue: { invalidateArticleCache: jest.fn() },
        },
      ],
    }).compile();

    useCase = module.get<UpdateArticleUseCase>(UpdateArticleUseCase);
    articleRepository = module.get(ArticleRepository);
    cacheService = module.get(RedisCacheService);
  });

  it('should return forbidden if user is not the author', async () => {
    const mockArticle = {
      authorId: 'owner-id',
      deletedAt: null,
    } as ArticleEntity;
    articleRepository.findOneById.mockResolvedValue(mockArticle);

    const cmd = new UpdateArticleCommand(
      'art-id',
      'wrong-user-id',
      'Title',
      'Desc',
    );
    const result = await useCase.execute(cmd);

    expect(result.getStatus()).toBe('Forbidden');
  });

  it('should update and invalidate cache if authorized', async () => {
    const mockArticle = {
      id: 'art-id',
      authorId: 'owner-id',
      title: 'Old',
      deletedAt: null,
      update: jest.fn(),
    } as unknown as ArticleEntity;

    articleRepository.findOneById.mockResolvedValue(mockArticle);
    articleRepository.save.mockResolvedValue({
      ...mockArticle,
      id: 'art-id',
    } as ArticleEntity);

    const cmd = new UpdateArticleCommand(
      'art-id',
      'owner-id',
      'New Title',
      'New Desc',
    );
    const result = await useCase.execute(cmd);

    expect(result.isSuccess()).toBe(true);
    expect(result.getDataOrThrow()).toBe('art-id');
    expect(cacheService.invalidateArticleCache).toHaveBeenCalledWith('art-id');
  });
});
