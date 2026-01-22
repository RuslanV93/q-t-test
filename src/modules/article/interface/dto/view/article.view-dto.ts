import { ArticleEntity } from '../../../domain/article.entity';
import { ApiProperty } from '@nestjs/swagger';

export class AuthorViewDto {
  @ApiProperty({ example: 'John Doe', description: 'Author name' })
  name: string;

  @ApiProperty({ example: 'john@example.com', description: 'Author email' })
  email: string;
}

export class ArticleViewDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Article ID',
  })
  id: string;

  @ApiProperty({ example: 'NodeJS Tutorial', description: 'Article title' })
  title: string;

  @ApiProperty({
    example: 'Learn NodeJS from scratch',
    description: 'Article description',
  })
  description: string;

  @ApiProperty({ type: AuthorViewDto, description: 'Author information' })
  author: AuthorViewDto;

  @ApiProperty({
    example: '2024-01-01T12:00:00.000Z',
    description: 'Publication date',
  })
  publishedAt: string;

  static mapToView(article: ArticleEntity) {
    const view = new this();
    view.id = article.id;
    view.title = article.title;
    view.description = article.description;
    view.author = {
      name: article.author.name,
      email: article.author.email,
    };
    view.publishedAt = article.createdAt.toISOString();
    return view;
  }
}

export class PaginationViewDto<T> {
  @ApiProperty({
    isArray: true,
    type: ArticleViewDto,
    description: 'List of items',
  })
  items: T[];

  @ApiProperty({ example: 100, description: 'Total number of items' })
  totalCount: number;

  @ApiProperty({ example: 1, description: 'Current page number' })
  pageNumber: number;

  @ApiProperty({ example: 10, description: 'Number of items per page' })
  pageSize: number;

  @ApiProperty({ example: 10, description: 'Total number of pages' })
  pagesCount: number;

  static create<T>(
    items: T[],
    totalCount: number,
    pageNumber: number,
    pageSize: number,
    pagesCount: number,
  ): PaginationViewDto<T> {
    const view = new PaginationViewDto<T>();
    view.items = items;
    view.totalCount = totalCount;
    view.pageNumber = pageNumber;
    view.pageSize = pageSize;
    view.pagesCount = pagesCount;
    return view;
  }
}
