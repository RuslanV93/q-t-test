import {
  DeleteArticleCommand,
  DeleteArticleUseCase,
} from '../../../src/modules/article/application/use-case/delete-article.use-case';
import { ArticleRepository } from '../../../src/modules/article/infrastructure/article.repository';
import { RedisCacheService } from '../../../src/modules/redis/application/redis.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ArticleEntity } from '../../../src/modules/article/domain/article.entity';

describe('DeleteArticleUseCase', () => {
  let useCase: DeleteArticleUseCase;
  let articleRepository: jest.Mocked<ArticleRepository>;
  let cacheService: jest.Mocked<RedisCacheService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteArticleUseCase,
        {
          provide: DataSource,
          useValue: { transaction: jest.fn((cb: any) => cb({})) },
        },
        {
          provide: ArticleRepository,
          useValue: { findOneById: jest.fn(), deleteOne: jest.fn() },
        },
        {
          provide: RedisCacheService,
          useValue: { invalidateArticleCache: jest.fn() },
        },
      ],
    }).compile();

    useCase = module.get<DeleteArticleUseCase>(DeleteArticleUseCase);
    articleRepository = module.get(ArticleRepository);
    cacheService = module.get(RedisCacheService);
  });

  it('should delete article and return noContent', async () => {
    const mockArticle = {
      id: 'a1',
      authorId: 'u1',
      deletedAt: null,
    } as ArticleEntity;
    articleRepository.findOneById.mockResolvedValue(mockArticle);

    const result = await useCase.execute(new DeleteArticleCommand('a1', 'u1'));

    expect(result.isSuccess()).toBe(true);
    expect(result.getStatusCode()).toBe(204);
    expect(articleRepository.deleteOne).toHaveBeenCalled();
    expect(cacheService.invalidateArticleCache).toHaveBeenCalledWith('a1');
  });

  it('should return notFound if article is already deleted', async () => {
    articleRepository.findOneById.mockResolvedValue({
      id: 'a1',
      deletedAt: new Date(),
    } as ArticleEntity);

    const result = await useCase.execute(new DeleteArticleCommand('a1', 'u1'));

    expect(result.getStatus()).toBe('NotFound');
  });
});
