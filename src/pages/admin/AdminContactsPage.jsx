import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, MessageSquareReply, Search, UserRound } from "lucide-react";
import { useAdminDashboardData } from "../../hooks/useAdminDashboardData";
import { formatDateTime, formatStatusLabel, getStatusStyles } from "../../lib/format";
function Card(props) {
    return (<section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {props.title ? (<div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">{props.title}</h3>
        </div>) : null}
      <div className="p-5">{props.children}</div>
    </section>);
}
export function AdminContactsPage() {
    const { loading, contacts, updateContactStatus, metrics, contactsSchemaError } = useAdminDashboardData();
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedId, setSelectedId] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [savingReply, setSavingReply] = useState(false);
    const filteredContacts = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        return contacts.filter((contact) => {
            const matchesStatus = statusFilter === "all" || contact.status === statusFilter;
            const matchesQuery = !normalizedQuery ||
                [contact.name, contact.email, contact.subject, contact.message].some((value) => value.toLowerCase().includes(normalizedQuery));
            return matchesStatus && matchesQuery;
        });
    }, [contacts, query, statusFilter]);
    const selectedContact = filteredContacts.find((contact) => contact.id === selectedId) || filteredContacts[0] || null;
    const selectedContactId = selectedContact?.id || null;
    const selectedContactReply = selectedContact?.adminReply || "";
    useEffect(() => {
        if (selectedContactId) {
            setSelectedId(selectedContactId);
            setReplyText(selectedContactReply);
            return;
        }
        setSelectedId(null);
        setReplyText("");
    }, [selectedContactId, selectedContactReply]);
    async function handleSaveReply() {
        if (!selectedContact)
            return;
        setSavingReply(true);
        try {
            await updateContactStatus(selectedContact.id, replyText.trim() ? "replied" : "read", replyText.trim() || null);
            setReplyText("");
        }
        finally {
            setSavingReply(false);
        }
    }
    if (loading) {
        return (<Card>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <LoaderCircle className="h-4 w-4 animate-spin"/>
          Loading contacts...
        </div>
      </Card>);
    }
    return (<div className="space-y-6">
      {contactsSchemaError ? (<div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">{contactsSchemaError}</div>) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Contacts</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.totalContacts}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Unread</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.unreadContacts}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Replied</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{metrics.repliedContacts}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <Card title="Contacts">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="text-sm text-slate-500">Review and reply to customer messages.</div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative block min-w-0 sm:min-w-[260px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"/>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" className="admin-input pl-10"/>
              </label>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="admin-input sm:min-w-[160px]">
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredContacts.length ? (filteredContacts.map((contact) => (<tr key={contact.id} onClick={() => {
                setSelectedId(contact.id);
                setReplyText(contact.adminReply || "");
            }} className={`cursor-pointer hover:bg-slate-50 ${selectedContact?.id === contact.id ? "bg-blue-50/70" : ""}`}>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                            <UserRound className="h-4 w-4"/>
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{contact.name}</p>
                            <p className="text-xs text-slate-500">{contact.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600">{contact.subject}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(contact.status)}`}>
                          {formatStatusLabel(contact.status)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-500">{formatDateTime(contact.createdAt)}</td>
                    </tr>))) : (<tr>
                    <td className="px-4 py-8 text-center text-slate-500" colSpan={4}>
                      No contact messages found.
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Message Details">
          {selectedContact ? (<div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Customer</p>
                <p className="mt-1 font-medium text-slate-900">{selectedContact.name}</p>
                <p className="mt-1 text-sm text-slate-500">{selectedContact.email}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Subject</p>
                <p className="mt-1 font-medium text-slate-900">{selectedContact.subject}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Message</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{selectedContact.message}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">Reply</p>
                <textarea value={replyText} onChange={(event) => setReplyText(event.target.value)} rows={6} className="admin-input mt-3 min-h-[140px] resize-y"/>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => void updateContactStatus(selectedContact.id, "read", replyText.trim() || null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Mark Read
                  </button>
                  <button type="button" onClick={() => void handleSaveReply()} className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white" disabled={savingReply}>
                    <MessageSquareReply className="h-4 w-4"/>
                    Save Reply
                  </button>
                </div>
              </div>
            </div>) : (<div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">Select a contact message to view details.</div>)}
        </Card>
      </div>
    </div>);
}
