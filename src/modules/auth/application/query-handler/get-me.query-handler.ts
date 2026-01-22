import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserQueryRepository } from '../../../user/infrastructure/user.query-repository';
import { Result } from '../../../../core/common/result/result.class';
import { MeViewDto } from '../../interface/dto/view/me.view-dto';

export class GetMeQuery {
  constructor(public userId: string) {}
}

@QueryHandler(GetMeQuery)
export class GetMeHandler implements IQueryHandler<GetMeQuery> {
  constructor(private readonly userQueryRepository: UserQueryRepository) {}
  async execute(query: GetMeQuery) {
    const user = await this.userQueryRepository.findById(query.userId);

    if (!user) {
      return Result.notFound('User not found');
    }
    return Result.ok(MeViewDto.mapToView(user));
  }
}
