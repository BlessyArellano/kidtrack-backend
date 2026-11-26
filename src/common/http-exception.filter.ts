import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger,
} from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error.';
    let errors: string[] = ['An unexpected error occurred.'];

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body: any = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
        errors = [body];
      } else if (Array.isArray(body.message)) {
        message = 'Validation failed.';
        errors = body.message;
      } else {
        message = body.message ?? exception.message;
        errors = [message];
      }
    } else {
      this.logger.error(exception);
    }

    res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }
}