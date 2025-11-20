import { Router } from 'express';
import { ListingController } from '../controllers/listingController';
import { SellerController } from '../controllers/sellerController';
import { validate } from '../../../shared/middleware/validator';
import {
  marketplaceListingCreateSchema,
  marketplacePurchaseBodySchema,
} from '../validators/marketplace';
import { idParamSchema } from '../../../shared/validators';

const router = Router();

// Marketplace Listings (browsing, creating, purchasing)
router.get('/listings', ListingController.getListings);

router.post(
  '/listings',
  validate({ body: marketplaceListingCreateSchema }),
  ListingController.createListing
);

router.post(
  '/listings/:listingId/purchase',
  validate({ params: idParamSchema, body: marketplacePurchaseBodySchema }),
  ListingController.purchaseListing
);

// Marketplace Seller/Wallet (wallet management, credits, seller dashboard)
router.get('/seller/wallet', SellerController.getWallet);

router.get('/seller/listings', SellerController.getMyListings);

router.post('/seller/credits/claim', SellerController.claimCredits);

export default router;

