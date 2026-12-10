import { isAuthenticated } from "@/lib/auth";
import { listLeads } from "@/lib/leads";
import { listPayments } from "@/lib/payments";
import { deskOrder, listPrintOrders } from "@/lib/print-orders";
import { listQuotes } from "@/lib/quotes";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
    const authed = await isAuthenticated();
    if (!authed) return <AdminLogin />;

    const [leads, payments, orders, quotes] = await Promise.all([listLeads(), listPayments(), listPrintOrders().then((items) => items.map(deskOrder)), listQuotes().catch(() => [])]);
    return <AdminDashboard initialLeads={leads} initialPayments={payments} initialOrders={orders} initialQuotes={quotes} />;
}
