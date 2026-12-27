import connectToDB from "@/lib/db/connect";
import { authUser } from "@/lib/auth/auth-server";
import WishlistModel from "@/lib/db/models/Wishlist";

export async function DELETE(req, { params }) {
  try {
    await connectToDB();
    const user = await authUser();
    if (!user) {
      return Response.json(
        { message: "Please login first !!" },
        { status: 401 }
      );
    }

    const productID = params.id;
    await WishlistModel.findOneAndDelete({
      user: user._id,
      product: productID,
    });

    return Response.json({ message: "Product removed successfully ^^" });
  } catch (err) {
    return Response.json(
      { message: err },
      {
        status: 500,
      }
    );
  }
}
