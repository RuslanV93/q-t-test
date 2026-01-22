import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ArticleRepository } from '../../infrastructure/article.repository';
import { Result } from '../../../../core/common/result/result.class';
import { ArticleEntity } from '../../domain/article.entity';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { ArticleViewDto } from '../../interface/dto/view/article.view-dto';

export class CreateArticleCommand {
  constructor(
    public title: string,
    public description: string,
    public authorId: string,
  ) {}
}

@CommandHandler(CreateArticleCommand)
export class CreateArticleUseCase implements ICommandHandler<CreateArticleCommand> {
  private logger: Logger;
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly articleRepository: ArticleRepository,
  ) {
    this.logger = new Logger('CreateArticleUseCase');
  }
  async execute(command: CreateArticleCommand) {
    // Проверка на уникальность. При желании закомментить.
    try {
      const existingArticle = await this.articleRepository.findOneByName(
        command.title,
      );

      if (existingArticle) {
        return Result.conflict('Title is already taken.');
      }

      const newArticle = ArticleEntity.create(
        command.title,
        command.description,
        command.authorId,
      );
      const savedArticle = await this.articleRepository.save(newArticle);

      return Result.ok(savedArticle.id);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : (error as string);

      this.logger.error(message);

      throw new InternalServerErrorException('Something went wrong');
    }
  }
}
