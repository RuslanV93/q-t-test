import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { ArticleEntity } from '../domain/article.entity';

@Injectable()
export class ArticleQueryRepository {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
  ) {}

  async findOneById(id: string) {
    return this.articleRepository.findOneBy({ id, deletedAt: IsNull() });
  }

  async findMany() {}
}
