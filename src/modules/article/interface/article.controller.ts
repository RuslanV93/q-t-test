import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  CurrentUser,
  CurrentUserPayload,
} from '../../../core/decorators/guard/extract-user-from-request.decorator';
import { JwtAuthGuard } from '../../../core/guards/jwt.guard';
import { CreateArticleCommand } from '../application/use-case/create-article.use-case';
import { Result } from '../../../core/common/result/result.class';
import { ArticleViewDto, PaginationViewDto } from './dto/view/article.view-dto';
import { DeleteArticleCommand } from '../application/use-case/delete-article.use-case';
import { UpdateArticleCommand } from '../application/use-case/update-article.use-case';
import { UUIDValidationPipe } from '../../../core/decorators/validation/uuid.validation-pipe';
import { QueryArticlesDto } from './dto/input/article-pagination.input-dto';
import { GetManyArticlesQuery } from '../application/query-handler/get-many-article.query-handler';
import { GetOneArticleQuery } from '../application/query-handler/get-one-article.query-handler';
import { ArticleInputDto } from './dto/input/update-article.input-dto';
import {
  GetArticleSwagger,
  GetManyArticlesSwagger,
} from './decorator/get-article.swagger-decorator';
import { CreateArticleSwagger } from './decorator/create-article.swagger-decorator';
import { UpdateArticleSwagger } from './decorator/update-article.swagger-decorator';
import { DeleteArticleSwagger } from './decorator/delete-article.swagger-decorator';

@Controller('article')
export class ArticleController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @GetManyArticlesSwagger()
  async getMany(
    @Query() query: QueryArticlesDto,
  ): Promise<Result<PaginationViewDto<ArticleViewDto>>> {
    return await this.queryBus.execute(new GetManyArticlesQuery(query));
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @GetArticleSwagger()
  async getOne(
    @Param('id', UUIDValidationPipe) id: string,
  ): Promise<Result<ArticleViewDto>> {
    return await this.queryBus.execute(new GetOneArticleQuery(id));
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @CreateArticleSwagger()
  async create(
    @Body() body: ArticleInputDto,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<Result<ArticleViewDto | null>> {
    const result: Result<string | null> = await this.commandBus.execute(
      new CreateArticleCommand(body.title, body.description, user.userId),
    );
    if (result.hasErrors()) {
      return result as unknown as Result<null>;
    }
    const articleId = result.getDataOrThrow();
    return await this.queryBus.execute(new GetOneArticleQuery(articleId));
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @UpdateArticleSwagger()
  async update(
    @Param('id', UUIDValidationPipe) id: string,
    @Body() body: ArticleInputDto,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<Result<ArticleViewDto | null>> {
    const result: Result<string | null> = await this.commandBus.execute(
      new UpdateArticleCommand(id, user.userId, body.title, body.description),
    );
    if (result.hasErrors()) {
      return result as unknown as Result<null>;
    }
    const newArticleId: string = result.getDataOrThrow();

    return await this.queryBus.execute(new GetOneArticleQuery(newArticleId));
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @DeleteArticleSwagger()
  async delete(
    @Param('id', UUIDValidationPipe) id: string,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<Result> {
    return await this.commandBus.execute(
      new DeleteArticleCommand(id, user.userId),
    );
  }
}
