import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("token");
  cookieStore.delete("refresh-token");

  return Response.json({ message: "با موفقیت خارج شدید" });
}