import UserPanelLayout from "@/components/layout/UserPanelLayout";
import WishlistClient from "@/components/wishlist/WishlistClient";
import connectToDB from "@/lib/db/connect";
import WishlistModel from "@/lib/db/models/Wishlist";
import { requireUser } from "@/lib/auth/requireUser";
import { serializeWishlistRows } from "@/lib/server/serializeWishlist";

const page = async () => {
  await connectToDB();
  const user = await requireUser("/p-user/wishlist");

  const wishlist = await WishlistModel.find({ user: user._id })
    .populate({
      path: "product",
      select: "name price score img discount stock category",
      populate: { path: "category", select: "title" },
    })
    .sort({ createdAt: -1 })
    .lean();

  const items = serializeWishlistRows(wishlist);

  return (
    <UserPanelLayout>
      <WishlistClient initialItems={items} isLoggedIn variant="panel" />
    </UserPanelLayout>
  );
};

export default page;
