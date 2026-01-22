import { Test, TestingModule } from '@nestjs/testing';
import {
  GetManyArticlesHandler,
  GetManyArticlesQuery,
} from '../../../src/modules/article/application/query-handler/get-many-article.query-handler';
import { ArticleRepository } from '../../../src/modules/article/infrastructure/article.repository';
import { RedisCacheService } from '../../../src/modules/redis/application/redis.service';
import { QueryArticlesDto } from '../../../src/modules/article/interface/dto/input/article-pagination.input-dto';
import { ArticleEntity } from '../../../src/modules/article/domain/article.entity';

describe('GetManyArticlesHandler', () => {
  let handler: GetManyArticlesHandler;
  let articleRepository: jest.Mocked<ArticleRepository>;
  let cacheService: jest.Mocked<RedisCacheService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetManyArticlesHandler,
        {
          provide: ArticleRepository,
          useValue: { findMany: jest.fn() },
        },
        {
          provide: RedisCacheService,
          useValue: { get: jest.fn(), set: jest.fn() },
        },
      ],
    }).compile();

    handler = module.get<GetManyArticlesHandler>(GetManyArticlesHandler);
    articleRepository = module.get(ArticleRepository);
    cacheService = module.get(RedisCacheService);
  });

  it('should return data from cache if exists', async () => {
    const cachedData = {
      items: [],
      totalCount: 0,
      pageNumber: 1,
      pageSize: 10,
      pagesCount: 0,
    };
    cacheService.get.mockResolvedValue(cachedData);

    const query = new GetManyArticlesQuery({} as QueryArticlesDto);
    const result = await handler.execute(query);

    expect(result.isSuccess()).toBe(true);
    expect(result.getDataOrThrow()).toEqual(cachedData);
    expect(articleRepository.findMany).not.toHaveBeenCalled();
  });

  it('should fetch from repo, map to view and save to cache', async () => {
    cacheService.get.mockResolvedValue(null);
    const mockArticle = {
      id: '1',
      title: 'T',
      description: 'D',
      authorId: 'a1',
      createdAt: new Date(),
      author: { name: 'N', email: 'E' },
    } as ArticleEntity;

    articleRepository.findMany.mockResolvedValue({
      items: [mockArticle],
      totalCount: 1,
      pageNumber: 1,
      pageSize: 10,
      pagesCount: 1,
    });

    const result = await handler.execute(
      new GetManyArticlesQuery({} as QueryArticlesDto),
    );

    expect(result.isSuccess()).toBe(true);
    expect(cacheService.set).toHaveBeenCalled();
    expect(result.getDataOrThrow().items[0].title).toBe('T');
  });
});
