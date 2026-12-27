"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { fetchGraphQL } from "@/lib/graphqlClient";

interface Order {
  id: string;
  onChainId: number;
  buyer: string;
  seller: string;
  amount: string;
  status: string;
  createdAt: string;
  txHash?: string;
}

interface OrdersData {
  orders: Order[];
}

const GET_ORDERS = `
  query GetOrders {
    orders {
      id
      onChainId
      buyer
      seller
      amount
      status
      createdAt
      txHash
    }
  }
`;

const STATUS_COLORS: Record<string, string> = {
  PENDING: "badge-pending",
  FUNDED: "badge-funded",
  FULFILLED: "badge-fulfilled",
  RELEASED: "badge-released",
  DISPUTED: "badge-disputed",
  RESOLVED: "badge-resolved",
};

function StatCard({
  title,
  value,
  subtitle,
  color,
}: {
  title: string;
  value: number | string;
  subtitle?: string;
  color?: string;
}) {
  return (
    <div className="card">
      <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
        {title}
      </p>
      <p
        className={`text-3xl font-bold mt-2 tracking-tight ${
          color || "text-slate-900 dark:text-white"
        }`}
      >
        {value}
      </p>
      {subtitle && (
        <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">{subtitle}</p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGraphQL<OrdersData>(GET_ORDERS)
      .then((data) => {
        setOrders(data.orders);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const stats = {
    total: orders.length,
    funded: orders.filter((o) => o.status === "FUNDED").length,
    released: orders.filter((o) => o.status === "RELEASED").length,
    disputed: orders.filter((o) => o.status === "DISPUTED").length,
    totalVolume: orders.reduce((acc, o) => acc + parseFloat(o.amount || "0"), 0),
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              Real-time overview of escrow marketplace activity
            </p>
          </div>
          <Link href="/orders" className="btn-primary text-sm">
            Manage Orders →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <StatCard title="Total Orders" value={stats.total} subtitle="All time" />
          <StatCard
            title="Active Escrows"
            value={stats.funded}
            subtitle="Funded"
            color="text-iris-600 dark:text-iris-400"
          />
          <StatCard
            title="Completed"
            value={stats.released}
            subtitle="Funds released"
            color="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            title="Disputes"
            value={stats.disputed}
            subtitle="Needs resolution"
            color="text-red-600 dark:text-red-400"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <StatCard
            title="Total Volume"
            value={`${stats.totalVolume.toFixed(4)} ETH`}
            subtitle="Across all orders"
            color="text-iris-600 dark:text-iris-300"
          />
          <StatCard
            title="Success Rate"
            value={
              stats.total > 0
                ? `${Math.round((stats.released / stats.total) * 100)}%`
                : "—"
            }
            subtitle="Released / Total"
            color="text-purple-600 dark:text-purple-400"
          />
          <StatCard
            title="Dispute Rate"
            value={
              stats.total > 0
                ? `${Math.round((stats.disputed / stats.total) * 100)}%`
                : "—"
            }
            subtitle="Disputed / Total"
            color="text-amber-600 dark:text-amber-400"
          />
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Orders
            </h2>
            <Link
              href="/orders"
              className="text-iris-600 dark:text-iris-400 text-sm font-medium hover:underline"
            >
              View all →
            </Link>
          </div>

          {loading && (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">
              Loading orders...
            </div>
          )}
          {error && (
            <div className="text-center py-10 text-red-600 dark:text-red-400 text-sm">
              Error: {error}
            </div>
          )}
          {!loading && !error && orders.length === 0 && (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">
              No orders yet.{" "}
              <Link
                href="/orders"
                className="text-iris-600 dark:text-iris-400 font-medium hover:underline"
              >
                Create one →
              </Link>
            </div>
          )}

          {!loading && orders.length > 0 && (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10">
                    <th className="table-header">Order #</th>
                    <th className="table-header">Buyer</th>
                    <th className="table-header">Seller</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-slate-100 dark:border-white/5 hover:bg-iris-50/40 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="table-cell">
                        <Link
                          href={`/orders/${order.id}`}
                          className="text-iris-600 dark:text-iris-400 hover:underline font-mono font-semibold"
                        >
                          #{order.onChainId}
                        </Link>
                      </td>
                      <td className="table-cell font-mono text-xs">
                        {order.buyer.slice(0, 10)}…
                      </td>
                      <td className="table-cell font-mono text-xs">
                        {order.seller.slice(0, 10)}…
                      </td>
                      <td className="table-cell font-mono font-medium">
                        {order.amount} ETH
                      </td>
                      <td className="table-cell">
                        <span className={STATUS_COLORS[order.status] || "badge"}>
                          {order.status}
                        </span>
                      </td>
                      <td className="table-cell text-slate-500 dark:text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
