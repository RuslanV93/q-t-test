import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../../../../user/domain/user.entity';

export class MeViewDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  email: string;

  @ApiProperty({ type: String })
  createdAt: string;

  static mapToView(user: UserEntity) {
    const view = new this();
    view.id = user.id;
    view.email = user.email;
    view.createdAt = user.createdAt.toISOString();
    return view;
  }
}
