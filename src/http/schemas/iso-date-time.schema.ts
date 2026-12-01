import { z } from 'zod'

/**
 * Data e hora ISO 8601 com fuso (ex.: 2027-01-10T20:00:00Z ou -03:00).
 *
 * Substitui z.coerce.date(), que aplica new Date() a qualquer entrada:
 * null e 0 viram 1970-01-01, true vira 1970-01-01T00:00:00.001Z e uma
 * data sem fuso é interpretada no fuso do servidor.
 */
export const isoDateTimeSchema = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value))
