import { ArticleRepository } from '../../../src/modules/article/infrastructure/article.repository';
import {
  CreateArticleCommand,
  CreateArticleUseCase,
} from '../../../src/modules/article/application/use-case/create-article.use-case';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { ArticleEntity } from '../../../src/modules/article/domain/article.entity';

describe('CreateArticleUseCase', () => {
  let useCase: CreateArticleUseCase;
  let articleRepository: jest.Mocked<ArticleRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateArticleUseCase,
        { provide: DataSource, useValue: {} },
        {
          provide: ArticleRepository,
          useValue: { findOneByName: jest.fn(), save: jest.fn() },
        },
      ],
    }).compile();

    useCase = module.get<CreateArticleUseCase>(CreateArticleUseCase);
    articleRepository = module.get(ArticleRepository);
  });

  it('should return conflict if title exists', async () => {
    articleRepository.findOneByName.mockResolvedValue({
      id: 'existing',
    } as ArticleEntity);

    const result = await useCase.execute(
      new CreateArticleCommand('Title', 'Desc', 'auth-id'),
    );

    expect(result.getStatus()).toBe('Conflict');
    expect(articleRepository.save).not.toHaveBeenCalled();
  });

  it('should save and return new id', async () => {
    articleRepository.findOneByName.mockResolvedValue(null);
    articleRepository.save.mockResolvedValue({
      id: 'new-uuid',
    } as ArticleEntity);

    const result = await useCase.execute(
      new CreateArticleCommand('New', 'Desc', 'auth-id'),
    );

    expect(result.isSuccess()).toBe(true);
    expect(result.getDataOrThrow()).toBe('new-uuid');
  });
});
