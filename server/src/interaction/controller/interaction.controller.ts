import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { InteractionsService } from '../service/Interactions.service';
import { User } from 'src/shared/decorators/user.decorator';

import { SkipThrottle } from '@nestjs/throttler';
import { Public } from 'src/shared/decorators/publicRoute.decorator';
import { OptionalAuthGuard } from 'src/shared/guard/OptionalAuth.guard';
import { ViewerId } from 'src/shared/decorators/viewer.decorator';


@SkipThrottle()
@Controller('interaction')
export class InteractionController {
  constructor(private readonly interactionService: InteractionsService) { }



  @Get("/:id/stat")
  async getTitleStat(
    @User("id") userId: string,
    @Param("id", new ParseUUIDPipe({ version: "4" })) titleId: string
  ) {
    return await this.interactionService.getTitleStat(userId,titleId)
  }
  
  @Public()
  @UseGuards(OptionalAuthGuard)
  @Get("/:id/user")
  async getUserStat(
    @Param("id", new ParseUUIDPipe({ version: "4" })) userId: string,
    @ViewerId() viewerId?: string,
  ) {
    return await this.interactionService.getUserStat(userId, viewerId)
  }

}
