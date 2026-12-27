import React from "react";
import PanelChrome from "./PanelChrome";
import { authUser } from "@/lib/auth/auth-server";
import { redirect } from "next/navigation";

const Layout = async ({ children }) => {
  const user = await authUser();

  if (!user) {
    redirect("/login-register?redirect=/p-user");
  }

  const userData = JSON.parse(JSON.stringify(user));

  return (
    <PanelChrome variant="user" user={userData}>
      {children}
    </PanelChrome>
  );
};

export default Layout;
