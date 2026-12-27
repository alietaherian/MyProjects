import connectToDB from "@/lib/db/connect";
import { verifyAccessToken } from "@/lib/auth/auth";
import { cookies } from "next/headers";
import UserModel from "@/lib/db/models/User";

export async function GET(req) {
  await connectToDB();
  const token = cookies().get("token");
  let user = null;

  if (token) {
    const tokenPayload = verifyAccessToken(token.value);
    if (tokenPayload) {
      user = await UserModel.findOne(
        { email: tokenPayload.email },
        "name role email phone"
      ).lean();
    }

    return Response.json(user);
  } else {
    return Response.json(
      {
        data: null,
        message: "Not access !!",
      },
      { status: 401 }
    );
  }
}

