import { createParamDecorator, ExecutionContext } from "@nestjs/common";

/** Id of the signed-in caller on a public route (set by OptionalAuthGuard), if any. */
export const ViewerId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string | undefined =>
    ctx.switchToHttp().getRequest().viewerId,
);
