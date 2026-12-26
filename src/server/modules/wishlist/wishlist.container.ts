import { WishlistRepository } from "./wishlist.repository";
import { WishlistService } from "./wishlist.service";

const wishlistRepository = new WishlistRepository();
const wishlistService = new WishlistService(wishlistRepository);

export { wishlistService };
