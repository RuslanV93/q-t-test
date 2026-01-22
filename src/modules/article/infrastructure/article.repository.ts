import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ArticleEntity } from '../domain/article.entity';
import { EntityManager, Repository } from 'typeorm';
import { UserEntity } from '../../user/domain/user.entity';
import { QueryArticlesDto } from '../interface/dto/input/article-pagination.input-dto';

@Injectable()
export class ArticleRepository {
  constructor(
    @InjectRepository(ArticleEntity)
    private articleRepository: Repository<ArticleEntity>,
  ) {}

  async findMany(query: QueryArticlesDto) {
    const qb = this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .where('article.deletedAt IS NULL');

    if (query.title) {
      qb.andWhere('article.title ILIKE :title', { title: `%${query.title}%` });
    }
    if (query.authorId) {
      qb.andWhere('article.authorId = :authorId', { authorId: query.authorId });
    }

    if (query.dateFrom) {
      qb.andWhere('article.createdAt >= :dateFrom', {
        dateFrom: query.dateFrom,
      });
    }

    if (query.dateTo) {
      qb.andWhere('article.createdAt <= :dateTo', { dateTo: query.dateTo });
    }

    const sortBy = query.sortBy || 'createdAt';
    const sortDirection = query.sortDirection || 'desc';
    qb.orderBy(
      `article.${sortBy}`,
      sortDirection.toUpperCase() as 'ASC' | 'DESC',
    );
    const pageNumber = query.pageNumber || 1;
    const pageSize = query.pageSize || 10;
    qb.skip((pageNumber - 1) * pageSize).take(pageSize);

    const [items, totalCount] = await qb.getManyAndCount();

    return {
      items,
      totalCount,
      pageNumber,
      pageSize,
      pagesCount: Math.ceil(totalCount / pageSize),
    };
  }

  async findOneById(id: string, manager?: EntityManager) {
    if (manager) {
      const repository: Repository<ArticleEntity> =
        manager.getRepository(ArticleEntity);
      return repository.findOneBy({ id });
    }
    return this.articleRepository.findOneBy({ id });
  }

  async findOneByName(title: string, manager?: EntityManager) {
    if (manager) {
      const repository: Repository<ArticleEntity> =
        manager.getRepository(ArticleEntity);
      return repository.findOneBy({ title });
    }
    return this.articleRepository.findOneBy({ title });
  }

  async save(article: ArticleEntity, manager?: EntityManager) {
    if (manager) {
      const repository: Repository<ArticleEntity> =
        manager.getRepository(ArticleEntity);
      return repository.save(article);
    }
    return this.articleRepository.save(article);
  }

  async deleteOne(article: ArticleEntity, manager?: EntityManager) {
    if (manager) {
      const repository = manager.getRepository(ArticleEntity);
      return repository.softRemove(article);
    }
    return this.articleRepository.softRemove(article);
  }
}
