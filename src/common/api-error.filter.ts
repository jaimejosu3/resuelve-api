import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { ApiError, ErrorCode } from '@jaimejosu3/resuelve-contracts';
import type { Request, Response } from 'express';
import { ZodError } from 'zod';

const codeByStatus: Record<number, ErrorCode> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'RATE_LIMITED',
  503: 'SERVICE_UNAVAILABLE',
};

type Described = { status: number; body: Omit<ApiError['error'], 'requestId'> };

const statusOf = (exception: unknown): number | undefined => {
  if (exception instanceof HttpException) return exception.getStatus();
  // Errores de Express (JSON mal formado, cuerpo demasiado grande): traen el estado en `status`.
  if (exception instanceof Error && 'status' in exception && typeof exception.status === 'number') return exception.status;
  return undefined;
};

const describe = (exception: unknown): Described => {
  if (exception instanceof ZodError) {
    const issues = exception.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
    return { status: 400, body: { code: 'VALIDATION_FAILED', message: 'Hay datos que no son válidos.', issues } };
  }
  const status = statusOf(exception);
  if (status === undefined || (status >= 500 && status !== 503)) {
    // El detalle va al registro, nunca al cliente.
    return { status: status ?? 500, body: { code: 'INTERNAL', message: 'Ocurrió un error. Inténtalo de nuevo.' } };
  }
  const message = exception instanceof HttpException ? exception.message : 'La petición no es válida.';
  return { status, body: { code: codeByStatus[status] ?? 'BAD_REQUEST', message } };
};

/** Da a todos los errores la forma de `apiErrorSchema`. */
@Catch()
export class ApiErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const { status, body } = describe(exception);
    if (status >= 500) this.logger.error({ err: exception }, 'Error al atender la petición');
    const response = http.getResponse<Response>();
    if (response.headersSent) {
      response.end();
      return;
    }
    const payload: ApiError = { error: { ...body, requestId: String(http.getRequest<Request>().id) } };
    response.status(status).json(payload);
  }
}
