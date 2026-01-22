import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ArticleRepository } from '../../infrastructure/article.repository';
import { Result } from '../../../../core/common/result/result.class';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { RedisCacheService } from '../../../redis/application/redis.service';

export class DeleteArticleCommand {
  constructor(
    public articleId: string,
    public authorId: string,
  ) {}
}

@CommandHandler(DeleteArticleCommand)
export class DeleteArticleUseCase implements ICommandHandler<DeleteArticleCommand> {
  private logger: Logger;
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly articleRepository: ArticleRepository,
    private readonly cacheService: RedisCacheService,
  ) {
    this.logger = new Logger('DeleteArticleUseCase');
  }
  async execute(command: DeleteArticleCommand): Promise<Result<void>> {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const article = await this.articleRepository.findOneById(
          command.articleId,
          manager,
        );
        if (!article || article.deletedAt !== null) {
          return Result.notFound('Article not found.');
        }
        if (article.authorId !== command.authorId) {
          return Result.forbidden('Resource ownership required.');
        }

        await this.articleRepository.deleteOne(article, manager);
        await this.cacheService.invalidateArticleCache(command.articleId);

        return Result.noContent();
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : (e as string);
      this.logger.error(message);
      throw new InternalServerErrorException(message);
    }
  }
}
