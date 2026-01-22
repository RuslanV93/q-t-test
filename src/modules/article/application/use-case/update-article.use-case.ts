import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ArticleRepository } from '../../infrastructure/article.repository';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { Result } from '../../../../core/common/result/result.class';
import { ArticleEntity } from '../../domain/article.entity';
import { RedisCacheService } from '../../../redis/application/redis.service';

export class UpdateArticleCommand {
  constructor(
    public id: string,
    public authorId: string,
    public title: string,
    public description: string,
  ) {}
}

@CommandHandler(UpdateArticleCommand)
export class UpdateArticleUseCase implements ICommandHandler<UpdateArticleCommand> {
  private logger: Logger;
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly articleRepository: ArticleRepository,
    private readonly cacheService: RedisCacheService,
  ) {
    this.logger = new Logger('UpdateArticleUseCase');
  }
  async execute(command: UpdateArticleCommand): Promise<Result<string | null>> {
    const { id, title, description, authorId } = command;
    try {
      return await this.dataSource.transaction(async (manager) => {
        const existingArticle: ArticleEntity | null =
          await this.articleRepository.findOneById(id);
        if (!existingArticle || existingArticle.deletedAt !== null) {
          return Result.notFound('Article not found');
        }
        if (existingArticle.authorId !== authorId) {
          return Result.forbidden('Resource ownership required.');
        }
        if (existingArticle.title === title) {
          return Result.conflict('Article title is taken');
        }
        existingArticle.update(title, description);

        const updatedArticle: ArticleEntity = await this.articleRepository.save(
          existingArticle,
          manager,
        );

        await this.cacheService.invalidateArticleCache(updatedArticle.id);

        return Result.ok(updatedArticle.id);
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);
      this.logger.error(message);
      throw new InternalServerErrorException(message);
    }
  }
}
