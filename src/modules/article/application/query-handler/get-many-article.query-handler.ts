import { QueryArticlesDto } from '../../interface/dto/input/article-pagination.input-dto';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { ArticleRepository } from '../../infrastructure/article.repository';
import { Result } from '../../../../core/common/result/result.class';
import {
  ArticleViewDto,
  PaginationViewDto,
} from '../../interface/dto/view/article.view-dto';
import { RedisCacheService } from '../../../redis/application/redis.service';

export class GetManyArticlesQuery {
  constructor(public queryParams: QueryArticlesDto) {}
}

@QueryHandler(GetManyArticlesQuery)
export class GetManyArticlesHandler implements IQueryHandler<GetManyArticlesQuery> {
  private logger: Logger;
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly cacheService: RedisCacheService,
  ) {
    this.logger = new Logger('GetManyArticlesHandler');
  }

  async execute(query: GetManyArticlesQuery) {
    try {
      const cacheKey = `articles:list:${JSON.stringify(query.queryParams)}`;
      const cached =
        await this.cacheService.get<PaginationViewDto<ArticleViewDto>>(
          cacheKey,
        );
      if (cached) {
        this.logger.log(`Cache hit for articles list`);
        return Result.ok(cached);
      }

      const articles = await this.articleRepository.findMany(query.queryParams);
      if (articles.items.length === 0) {
        return Result.ok(
          PaginationViewDto.create<ArticleViewDto>(
            [],
            0,
            query.queryParams.pageNumber || 1,
            query.queryParams.pageSize || 10,
            0,
          ),
        );
      }
      const mappedItems = articles.items.map((article) =>
        ArticleViewDto.mapToView(article),
      );

      const totalView = PaginationViewDto.create(
        mappedItems,
        articles.totalCount,
        articles.pageNumber,
        articles.pageSize,
        articles.pagesCount,
      );

      await this.cacheService.set(cacheKey, totalView, 180);

      return Result.ok(totalView);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);
      this.logger.error(message);
      throw new InternalServerErrorException(message);
    }
  }
}
