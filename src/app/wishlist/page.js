import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import WishlistClient from "@/components/wishlist/WishlistClient";
import connectToDB from "@/lib/db/connect";
import { authUser } from "@/lib/auth/auth-server";
import { serializeWishlistRows } from "@/lib/server/serializeWishlist";
import WishlistModel from "@/lib/db/models/Wishlist";

const WishlistPage = async () => {
  await connectToDB();
  const user = await authUser();
  let items = [];

  if (user) {
    const wishes = await WishlistModel.find({ user: user._id })
      .populate({
        path: "product",
        select: "name price score img discount stock category",
        populate: { path: "category", select: "title" },
      })
      .sort({ createdAt: -1 })
      .lean();
    items = serializeWishlistRows(wishes);
  }

  return (
    <>
      <Navbar />
      <Breadcrumb route={"علاقه مندی ها"} />
      <WishlistClient initialItems={items} isLoggedIn={!!user} />
      <Footer />
    </>
  );
};

export default WishlistPage;
