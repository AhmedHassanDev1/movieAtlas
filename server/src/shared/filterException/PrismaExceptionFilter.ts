import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";

@Catch(
    Prisma.PrismaClientKnownRequestError,
    Prisma.PrismaClientValidationError,
    Prisma.PrismaClientInitializationError,
    Prisma.PrismaClientUnknownRequestError,
)
export class PrismaExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(PrismaExceptionFilter.name);

    catch(exception: any, host: ArgumentsHost) {
        // Full details stay in the server logs; clients only get a safe, generic message
        // (raw Prisma messages contain file paths and query internals).
        this.logger.error(exception.message, exception.stack);

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = "Something went wrong, please try again.";

        if (exception instanceof Prisma.PrismaClientKnownRequestError) {
            if (exception.code === "P2002") {
                status = HttpStatus.CONFLICT;
                message = "This record already exists.";
            } else if (exception.code === "P2025") {
                status = HttpStatus.NOT_FOUND;
                message = "Record not found.";
            } else if (exception.code === "P2003") {
                status = HttpStatus.BAD_REQUEST;
                message = "Related record does not exist.";
            }
        }

        host.switchToHttp().getResponse().status(status).json({ statusCode: status, message });
    }
}
