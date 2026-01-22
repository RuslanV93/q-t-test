import { BasicEntity } from '../../../core/common/types/base.entity';
import { UserEntity } from '../../user/domain/user.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity()
export class ArticleEntity extends BasicEntity {
  @Column()
  title: string;

  @Column()
  description: string;

  @ManyToOne(() => UserEntity, (u) => u.articles, { eager: true })
  @JoinColumn()
  author: UserEntity;

  @Column()
  authorId: string;

  static create(
    title: string,
    description: string,
    authorId: string,
  ): ArticleEntity {
    const article = new this();
    article.title = title;
    article.description = description;
    article.authorId = authorId;
    return article;
  }

  update(title: string, description: string) {
    this.title = title;
    this.description = description;
    return this;
  }
}
