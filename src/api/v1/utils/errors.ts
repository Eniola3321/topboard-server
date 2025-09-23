import { Request, Response } from 'express';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    // Restore prototype chain (important when extending built-ins in TS)
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// ---------------------- Informational Responses ----------------------
export class Continue extends AppError {
  constructor(message = 'Continue', statusCode = 100) {
    super(message, statusCode);
  }
}
export class SwitchingProtocols extends AppError {
  constructor(message = 'Switching Protocols', statusCode = 101) {
    super(message, statusCode);
  }
}
export class Processing extends AppError {
  constructor(message = 'Processing', statusCode = 102) {
    super(message, statusCode);
  }
}
export class EarlyHints extends AppError {
  constructor(message = 'Early Hints', statusCode = 103) {
    super(message, statusCode);
  }
}

// ---------------------- Successful Responses ----------------------
export class OK extends AppError {
  constructor(message = 'OK', statusCode = 200) {
    super(message, statusCode);
  }
}
export class Created extends AppError {
  constructor(message = 'Created', statusCode = 201) {
    super(message, statusCode);
  }
}
export class Accepted extends AppError {
  constructor(message = 'Accepted', statusCode = 202) {
    super(message, statusCode);
  }
}
export class NoContent extends AppError {
  constructor(message = 'No Content', statusCode = 204) {
    super(message, statusCode);
  }
}
export class ResetContent extends AppError {
  constructor(message = 'Reset Content', statusCode = 205) {
    super(message, statusCode);
  }
}

// ---------------------- Redirection ----------------------
export class MultipleChoices extends AppError {
  constructor(message = 'Multiple Choices', statusCode = 300) {
    super(message, statusCode);
  }
}
export class MovedPermanently extends AppError {
  constructor(message = 'Moved Permanently', statusCode = 301) {
    super(message, statusCode);
  }
}
export class Found extends AppError {
  constructor(message = 'Found', statusCode = 302) {
    super(message, statusCode);
  }
}
export class SeeOther extends AppError {
  constructor(message = 'See Other', statusCode = 303) {
    super(message, statusCode);
  }
}
export class NotModified extends AppError {
  constructor(message = 'Not Modified', statusCode = 304) {
    super(message, statusCode);
  }
}
export class TemporaryRedirect extends AppError {
  constructor(message = 'Temporary Redirect', statusCode = 307) {
    super(message, statusCode);
  }
}
export class PermanentRedirect extends AppError {
  constructor(message = 'Permanent Redirect', statusCode = 308) {
    super(message, statusCode);
  }
}

// ---------------------- Client Errors ----------------------
export class BadRequestError extends AppError {
  constructor(message = 'Bad Request', statusCode = 400) {
    super(message, statusCode);
  }
}
export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', statusCode = 401) {
    super(message, statusCode);
  }
}
export class PaymentRequiredError extends AppError {
  constructor(message = 'Payment Required', statusCode = 402) {
    super(message, statusCode);
  }
}
export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', statusCode = 403) {
    super(message, statusCode);
  }
}
export class NotFoundError extends AppError {
  constructor(message = 'Not Found', statusCode = 404) {
    super(message, statusCode);
  }
}
export class MethodNotAllowedError extends AppError {
  constructor(message = 'Method Not Allowed', statusCode = 405) {
    super(message, statusCode);
  }
}
export class NotAcceptableError extends AppError {
  constructor(message = 'Not Acceptable', statusCode = 406) {
    super(message, statusCode);
  }
}
export class ProxyAuthRequiredError extends AppError {
  constructor(message = 'Proxy Authentication Required', statusCode = 407) {
    super(message, statusCode);
  }
}
export class RequestTimeoutError extends AppError {
  constructor(message = 'Request Timeout', statusCode = 408) {
    super(message, statusCode);
  }
}
export class ConflictError extends AppError {
  constructor(message = 'Conflict', statusCode = 409) {
    super(message, statusCode);
  }
}
export class GoneError extends AppError {
  constructor(message = 'Gone', statusCode = 410) {
    super(message, statusCode);
  }
}

// ---------------------- Server Errors ----------------------
export class InternalServerError extends AppError {
  constructor(message = 'Internal Server Error', statusCode = 500) {
    super(message, statusCode);
  }
}
export class NotImplementedError extends AppError {
  constructor(message = 'Not Implemented', statusCode = 501) {
    super(message, statusCode);
  }
}
export class BadGatewayError extends AppError {
  constructor(message = 'Bad Gateway', statusCode = 502) {
    super(message, statusCode);
  }
}
export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service Unavailable', statusCode = 503) {
    super(message, statusCode);
  }
}
export class GatewayTimeoutError extends AppError {
  constructor(message = 'Gateway Timeout', statusCode = 504) {
    super(message, statusCode);
  }
}
export class HTTPVersionNotSupportedError extends AppError {
  constructor(message = 'HTTP Version Not Supported', statusCode = 505) {
    super(message, statusCode);
  }
}
export class VariantAlsoNegotiatesError extends AppError {
  constructor(message = 'Variant Also Negotiates', statusCode = 506) {
    super(message, statusCode);
  }
}
export class InsufficientStorageError extends AppError {
  constructor(message = 'Insufficient Storage', statusCode = 507) {
    super(message, statusCode);
  }
}
export class LoopDetectedError extends AppError {
  constructor(message = 'Loop Detected', statusCode = 508) {
    super(message, statusCode);
  }
}
export class NotExtendedError extends AppError {
  constructor(message = 'Not Extended', statusCode = 510) {
    super(message, statusCode);
  }
}
export class NetworkAuthRequiredError extends AppError {
  constructor(message = 'Network Authentication Required', statusCode = 511) {
    super(message, statusCode);
  }
}

// ---------------------- Error Handler Middleware ----------------------
const errorHandler = (err: AppError, req: Request, res: Response) => {
  const message = err?.message || 'Internal Server Error';
  const status = err?.statusCode || 500;

  console.error(`Error at ${req.url}:`, message);

  res.status(status).json({
    success: false,
    statusCode: status,
    message,
  });
};

export default errorHandler;
