import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ZodError, z } from 'zod'

import { DomainError } from '@/domain/errors/domain.error'
import { domainErrorStatus } from '@/http/error/domain-error-status'

import { env } from '@/utils/config/env'
import { AppError } from '@/utils/errors/app.error'

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ZodError) {
    const { formErrors, fieldErrors } = z.flattenError(error)
    return reply.status(400).send({
      message: 'Validation error',
      errors: fieldErrors,
      ...(formErrors.length > 0 && { formErrors }),
    })
  }

  if (error instanceof DomainError) {
    return reply.status(domainErrorStatus[error.code]).send({
      message: error.message,
      code: error.code,
      ...(error.details !== undefined && { details: error.details }),
    })
  }

  if (error instanceof AppError && error.expose) {
    return reply.status(error.status).send({
      message: error.message,
      code: error.code,
      ...(error.details !== undefined && { details: error.details }),
    })
  }

  if (error.statusCode && error.statusCode < 500) {
    return reply.status(error.statusCode).send({ message: error.message })
  }

  request.log.error(error)

  return reply.status(500).send({
    message: 'Internal server error',
    ...(env.NODE_ENV === 'development' && { detail: error.message }),
  })
}
