import { redirect } from "next/navigation";

const CompleteRedirect = ({ searchParams }) => {
  const authority = searchParams?.authority;
  redirect(authority ? `/checkout/success?authority=${authority}` : "/checkout/success");
};

export default CompleteRedirect;
