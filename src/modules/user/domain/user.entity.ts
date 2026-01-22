import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BasicEntity } from '../../../core/common/types/base.entity';
import { ArticleEntity } from '../../article/domain/article.entity';

@Entity()
export class UserEntity extends BasicEntity {
  @Column()
  @Index()
  email: string;

  @Column()
  name: string;

  @Column()
  passwordHash: string;

  @OneToMany(() => ArticleEntity, (post) => post.author, {
    onDelete: 'CASCADE',
  })
  articles: ArticleEntity[];

  static create(email: string, name: string, passwordHash: string) {
    const user = new this();
    user.email = email;
    user.name = name;
    user.passwordHash = passwordHash;
    return user;
  }
}
