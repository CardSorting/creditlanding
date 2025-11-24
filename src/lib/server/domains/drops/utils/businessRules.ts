/**
 * Business Rules
 * Single source of truth for business logic and validation
 */

import { NotFoundError, UnauthorizedError } from '../../../shared/errors';
import { DropOwnershipService } from '../services/dropOwnershipService';
import { ERROR_MESSAGES } from '../constants';

/**
 * Verify ownership of a token
 * Throws appropriate errors if ownership check fails
 */
export async function verifyTokenOwnership(
  tokenId: string,
  userId: string
): Promise<void> {
  const ownership = await DropOwnershipService.getOwnershipToken(tokenId);
  if (!ownership) {
    throw new NotFoundError(ERROR_MESSAGES.OWNERSHIP_TOKEN_NOT_FOUND);
  }
  if (ownership.ownerId !== userId) {
    throw new UnauthorizedError(ERROR_MESSAGES.NOT_TOKEN_OWNER);
  }
}

// Secondary marketplace business rules removed - secondary marketplace features have been removed

