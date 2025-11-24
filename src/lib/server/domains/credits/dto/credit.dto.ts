/**
 * Credit DTOs
 */

import { z } from 'zod';
import { RequestDTO } from '../../../shared/dto';
import { TRANSACTION_TYPE } from '../constants';

/**
 * DTO for claiming daily credits
 */
export class ClaimDailyCreditsDTO extends RequestDTO {
  schema = z.object({});
}

/**
 * DTO for getting wallet summary
 */
export class GetWalletSummaryDTO extends RequestDTO {
  schema = z.object({
    limit: z.coerce.number().int().positive().max(100).optional(),
    includePurchases: z.coerce.boolean().optional(),
  });
}

/**
 * DTO for getting transaction history
 */
export class GetTransactionsDTO extends RequestDTO {
  schema = z.object({
    limit: z.coerce.number().int().positive().max(100).optional(),
    offset: z.coerce.number().int().nonnegative().optional(),
    type: z.enum([
      TRANSACTION_TYPE.PURCHASE_DEBIT,
      TRANSACTION_TYPE.SALE_CREDIT,
      TRANSACTION_TYPE.CREDIT_GRANT,
      TRANSACTION_TYPE.REFUND,
    ]).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  });
}

