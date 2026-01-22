import {
  CommandHandler,
  ICommandHandler,
  IQueryHandler,
  QueryHandler,
} from '@nestjs/cqrs';
import { ArticleQueryRepository } from '../../infrastructure/article.query-repository';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { ArticleViewDto } from '../../interface/dto/view/article.view-dto';
import { Result } from '../../../../core/common/result/result.class';
import { RedisCacheService } from '../../../redis/application/redis.service';

export class GetOneArticleQuery {
  constructor(public id: string) {}
}

@QueryHandler(GetOneArticleQuery)
export class GetOneArticleHandler implements IQueryHandler<GetOneArticleQuery> {
  private logger: Logger;
  constructor(
    private readonly articleQueryRepository: ArticleQueryRepository,
    private readonly cacheService: RedisCacheService,
  ) {
    this.logger = new Logger('GetOneArticleHandler');
  }

  async execute(
    query: GetOneArticleQuery,
  ): Promise<Result<ArticleViewDto | null>> {
    try {
      const cacheKey = `article:${query.id}`;
      const cached = await this.cacheService.get<ArticleViewDto>(cacheKey);
      if (cached) {
        this.logger.log(`Cache hit for article ${query.id}`);
        return Result.ok(cached);
      }

      const article = await this.articleQueryRepository.findOneById(query.id);
      if (!article) {
        return Result.notFound('Article not found');
      }
      const articleView = ArticleViewDto.mapToView(article);

      await this.cacheService.set(cacheKey, articleView, 300);

      return Result.ok(articleView);
    } catch (e) {
      const message = e instanceof Error ? e.message : (e as string);
      this.logger.error(message);
      throw new InternalServerErrorException(message);
    }
  }
}
