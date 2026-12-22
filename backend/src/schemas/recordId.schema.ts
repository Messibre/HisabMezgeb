import { z } from 'zod';

/**
 * The app may choose the id of a new record. When the reply gets lost on a weak
 * connection it sends the same id again, and the record is not created twice.
 */
export const newRecordIdSchema = z.string().uuid('Invalid record ID format').optional();
