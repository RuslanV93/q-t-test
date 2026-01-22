import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleEntity } from './domain/article.entity';
import { ArticleController } from './interface/article.controller';
import { GetOneArticleHandler } from './application/query-handler/get-one-article.query-handler';
import { GetManyArticlesHandler } from './application/query-handler/get-many-article.query-handler';
import { UpdateArticleUseCase } from './application/use-case/update-article.use-case';
import { DeleteArticleUseCase } from './application/use-case/delete-article.use-case';
import { CreateArticleUseCase } from './application/use-case/create-article.use-case';
import { ArticleQueryRepository } from './infrastructure/article.query-repository';
import { ArticleRepository } from './infrastructure/article.repository';
import { UserEntity } from '../user/domain/user.entity';
import { RedisModule } from '../redis/redis.module';
import { RedisCacheService } from '../redis/application/redis.service';

@Module({
  imports: [TypeOrmModule.forFeature([ArticleEntity, UserEntity]), RedisModule],
  providers: [
    GetOneArticleHandler,
    GetManyArticlesHandler,
    UpdateArticleUseCase,
    DeleteArticleUseCase,
    CreateArticleUseCase,
    ArticleQueryRepository,
    ArticleRepository,
    RedisCacheService,
  ],
  controllers: [ArticleController],
})
export class ArticleModule {}
