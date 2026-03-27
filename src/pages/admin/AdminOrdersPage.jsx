import { LoaderCircle, ReceiptText } from "lucide-react";
import { formatCurrency, formatDateTime, formatStatusLabel, getStatusStyles } from "../../lib/format";
import { useAdminDashboardData } from "../../hooks/useAdminDashboardData";
function Card(props) {
    return (<section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {props.title ? (<div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">{props.title}</h3>
        </div>) : null}
      <div className="p-5">{props.children}</div>
    </section>);
}
export function AdminOrdersPage() {
    const { loading, orders, updateOrderStatus, metrics } = useAdminDashboardData();
    if (loading) {
        return (<Card>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <LoaderCircle className="h-4 w-4 animate-spin"/>
          Loading orders...
        </div>
      </Card>);
    }
    return (<div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.pendingOrders}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Delivered</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.deliveredOrders}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{formatCurrency(metrics.totalRevenue)}</p>
        </div>
      </div>

      <Card title="Orders">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Details</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {orders.map((order) => (<tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-4 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                        <ReceiptText className="h-4 w-4"/>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{order.order_id}</p>
                        <p className="mt-1 text-xs text-slate-500">{formatDateTime(order.created_at)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-600">
                    <p className="font-medium text-slate-900">{order.package_name}</p>
                    <p className="mt-1 text-sm">
                      {(order.category_name || "General")} · UID: {order.player_uid}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-slate-900">{formatCurrency(Number(order.amount_bdt))}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(order.status)}`}>
                      {formatStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {["pending", "processing", "delivered", "failed"].map((status) => (<button key={status} type="button" onClick={() => void updateOrderStatus(order.id, status)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                          {status}
                        </button>))}
                    </div>
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>);
}
