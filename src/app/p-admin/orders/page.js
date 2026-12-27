import Layout from "@/components/layout/AdminPanelLayout";
import OrdersClient from "@/components/panel/admin/orders/OrdersClient";
import { getOrderStats, listPaidOrders } from "@/lib/server/orderInvoice.server";

export const dynamic = "force-dynamic";

const OrdersPage = async () => {
  const [orders, stats] = await Promise.all([listPaidOrders(), getOrderStats()]);

  return (
    <Layout>
      <main>
        <OrdersClient
          initialOrders={JSON.parse(JSON.stringify(orders))}
          initialStats={stats}
        />
      </main>
    </Layout>
  );
};

export default OrdersPage;
