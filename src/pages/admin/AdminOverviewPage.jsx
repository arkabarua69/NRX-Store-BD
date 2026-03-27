import { FolderKanban, Layers3, Package2, ReceiptText, WalletCards } from "lucide-react";
import { formatCurrency, formatDateTime, formatStatusLabel, getStatusStyles } from "../../lib/format";
import { useAdminDashboardData } from "../../hooks/useAdminDashboardData";
function Card(props) {
    return (<section className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${props.className || ""}`}>
      {props.title ? (<div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">{props.title}</h3>
        </div>) : null}
      <div className="p-5">{props.children}</div>
    </section>);
}
function StatCard(props) {
    return (<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{props.label}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{props.value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-600">{props.icon}</div>
      </div>
      <p className="mt-2 text-sm text-slate-500">{props.detail}</p>
    </div>);
}
export function AdminOverviewPage() {
    const { loading, catalogSchemaError, sections, categories, packages, orders, contacts, metrics } = useAdminDashboardData();
    if (loading) {
        return <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">Loading overview...</div>;
    }
    const recentOrders = orders.slice(0, 5);
    const recentContacts = contacts.slice(0, 5);
    return (<div className="space-y-6">
      {catalogSchemaError ? (<div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">{catalogSchemaError}</div>) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={orders.length} detail={`${metrics.pendingOrders} need attention`} icon={<ReceiptText className="h-5 w-5"/>}/>
        <StatCard label="Unread Contacts" value={metrics.unreadContacts} detail={`${metrics.totalContacts} contact messages`} icon={<FolderKanban className="h-5 w-5"/>}/>
        <StatCard label="Revenue" value={formatCurrency(metrics.totalRevenue)} detail={`${metrics.deliveredOrders} delivered orders`} icon={<WalletCards className="h-5 w-5"/>}/>
        <StatCard label="Active Categories" value={metrics.activeCategories} detail={`${metrics.activeSections} sections, ${metrics.activePackages} packages`} icon={<Package2 className="h-5 w-5"/>}/>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Sections" value={sections.length} detail="Homepage groups" icon={<Layers3 className="h-5 w-5"/>}/>
        <StatCard label="Categories" value={categories.length} detail="Category pages" icon={<FolderKanban className="h-5 w-5"/>}/>
        <StatCard label="Packages" value={packages.length} detail="Offer options" icon={<Package2 className="h-5 w-5"/>}/>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card title="Recent Orders">
          {recentOrders.length ? (<div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Details</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {recentOrders.map((order) => (<tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-900">{order.order_id}</p>
                        <p className="mt-1 text-xs text-slate-500">{formatDateTime(order.created_at)}</p>
                      </td>
                      <td className="px-4 py-4 text-slate-600">
                        {(order.category_name || "General")} · {order.package_name}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(order.status)}`}>
                          {formatStatusLabel(order.status)}
                        </span>
                      </td>
                    </tr>))}
                </tbody>
              </table>
            </div>) : (<div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">No orders yet.</div>)}
        </Card>

        <Card title="Recent Contacts">
          {recentContacts.length ? (<div className="space-y-3">
              {recentContacts.map((contact) => (<div key={contact.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{contact.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{contact.subject}</p>
                    </div>
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(contact.status)}`}>
                      {formatStatusLabel(contact.status)}
                    </span>
                  </div>
                </div>))}
            </div>) : (<div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">No contact messages yet.</div>)}
        </Card>
      </div>
    </div>);
}
