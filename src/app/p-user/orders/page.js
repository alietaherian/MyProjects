import Layout from "@/components/layout/UserPanelLayout";
import UserOrdersClient from "@/components/panel/user/orders/UserOrdersClient";
import { requireUser } from "@/lib/auth/requireUser";
import { listIncompleteOrders, listPaidOrders } from "@/lib/server/orderInvoice.server";

export const dynamic = "force-dynamic";

const UserOrdersPage = async () => {
  const user = await requireUser("/p-user/orders");
  const [orders, incomplete] = await Promise.all([
    listPaidOrders({ userId: user._id, phone: user.phone }),
    listIncompleteOrders({ userId: user._id, phone: user.phone }),
  ]);

  return (
    <Layout>
      <UserOrdersClient
        initialOrders={JSON.parse(JSON.stringify(orders))}
        initialIncomplete={JSON.parse(JSON.stringify(incomplete))}
      />
    </Layout>
  );
};

export default UserOrdersPage;
