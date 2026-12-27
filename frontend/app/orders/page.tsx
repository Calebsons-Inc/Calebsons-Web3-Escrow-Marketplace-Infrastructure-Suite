"use client";

import { useState, useEffect, useCallback } from "react";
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

interface CreateOrderData {
  createOrder: { order: Order; message: string };
}

const GET_ORDERS = `
  query GetOrders($status: OrderStatus) {
    orders(status: $status) {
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

const CREATE_ORDER = `
  mutation CreateOrder($buyer: String!, $seller: String!, $amount: String!) {
    createOrder(buyer: $buyer, seller: $seller, amount: $amount) {
      order {
        id
        onChainId
        buyer
        seller
        amount
        status
      }
      message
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

const ALL_STATUSES = [
  "ALL",
  "PENDING",
  "FUNDED",
  "FULFILLED",
  "RELEASED",
  "DISPUTED",
  "RESOLVED",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ buyer: "", seller: "", amount: "" });

  const loadOrders = useCallback((status?: string) => {
    setLoading(true);
    const variables = status && status !== "ALL" ? { status } : {};
    fetchGraphQL<OrdersData>(GET_ORDERS, variables)
      .then((data) => {
        setOrders(data.orders);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadOrders(statusFilter !== "ALL" ? statusFilter : undefined);
  }, [statusFilter, loadOrders]);

  const handleCreate = async () => {
    setCreating(true);
    try {
      await fetchGraphQL<CreateOrderData>(CREATE_ORDER, form);
      setShowCreateModal(false);
      setForm({ buyer: "", seller: "", amount: "" });
      loadOrders();
    } catch (err) {
      alert("Error creating order: " + (err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Orders
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              Manage and track your on-chain escrow agreements
            </p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary text-sm">
            + New Order
          </button>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === s
                  ? "bg-iris-600 dark:bg-iris-500 text-white shadow-sm shadow-iris-600/20"
                  : "bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-iris-50 dark:hover:bg-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="card">
          {loading && (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">
              Loading...
            </div>
          )}
          {error && (
            <div className="text-center py-10 text-red-600 dark:text-red-400 text-sm">
              Error: {error}
            </div>
          )}
          {!loading && !error && orders.length === 0 && (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">
              No orders found.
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
                    <th className="table-header">Date</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-slate-100 dark:border-white/5 hover:bg-iris-50/40 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="table-cell">
                        <span className="font-mono font-semibold text-iris-600 dark:text-iris-400">
                          #{order.onChainId}
                        </span>
                      </td>
                      <td className="table-cell font-mono text-xs">
                        {order.buyer.slice(0, 12)}…
                      </td>
                      <td className="table-cell font-mono text-xs">
                        {order.seller.slice(0, 12)}…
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
                      <td className="table-cell">
                        <Link
                          href={`/orders/${order.id}`}
                          className="text-iris-600 dark:text-iris-400 hover:underline text-sm font-medium"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Create Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="card w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
              Create New Order
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Register a new escrow agreement between buyer and seller
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Buyer Address
                </label>
                <input
                  type="text"
                  className="input-field font-mono text-sm"
                  placeholder="0x..."
                  value={form.buyer}
                  onChange={(e) => setForm({ ...form, buyer: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Seller Address
                </label>
                <input
                  type="text"
                  className="input-field font-mono text-sm"
                  placeholder="0x..."
                  value={form.seller}
                  onChange={(e) => setForm({ ...form, seller: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Amount (ETH)
                </label>
                <input
                  type="number"
                  className="input-field font-mono text-sm"
                  placeholder="0.1"
                  step="0.001"
                  min="0"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCreate}
                disabled={creating}
                className="btn-primary flex-1 text-sm"
              >
                {creating ? "Creating..." : "Create Order"}
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary flex-1 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
