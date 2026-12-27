"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  updatedAt: string;
  txHash?: string;
  blockNumber?: number;
  buyerUser?: { id: string; address: string };
}

interface OrderData {
  order: Order;
}

interface UpdateOrderData {
  deposit?: Order;
  fulfill?: Order;
  release?: Order;
  dispute?: Order;
  resolve?: Order;
}

const GET_ORDER = `
  query GetOrder($id: ID!) {
    order(id: $id) {
      id
      onChainId
      buyer
      seller
      amount
      status
      createdAt
      updatedAt
      txHash
      blockNumber
      buyerUser { id address }
    }
  }
`;

const DEPOSIT = `mutation Deposit($orderId: ID!, $txHash: String!) { deposit(orderId: $orderId, txHash: $txHash) { id status txHash } }`;
const FULFILL = `mutation Fulfill($orderId: ID!) { fulfill(orderId: $orderId) { id status } }`;
const RELEASE = `mutation Release($orderId: ID!) { release(orderId: $orderId) { id status } }`;
const DISPUTE = `mutation Dispute($orderId: ID!) { dispute(orderId: $orderId) { id status } }`;
const RESOLVE = `mutation Resolve($orderId: ID!, $winner: String!) { resolve(orderId: $orderId, winner: $winner) { id status } }`;

const STATUS_COLORS: Record<string, string> = {
  PENDING: "badge-pending",
  FUNDED: "badge-funded",
  FULFILLED: "badge-fulfilled",
  RELEASED: "badge-released",
  DISPUTED: "badge-disputed",
  RESOLVED: "badge-resolved",
};

const STATUS_STEPS = ["PENDING", "FUNDED", "FULFILLED", "RELEASED"];

export default function OrderDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [txHashInput, setTxHashInput] = useState("");
  const [winnerInput, setWinnerInput] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrder = useCallback(() => {
    if (!id) return;
    fetchGraphQL<OrderData>(GET_ORDER, { id })
      .then((data) => {
        setOrder(data.order);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const runMutation = async (query: string, variables: Record<string, unknown>) => {
    setActionLoading(true);
    try {
      await fetchGraphQL<UpdateOrderData>(query, variables);
      loadOrder();
    } catch (err) {
      alert("Action failed: " + (err as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-slate-500 dark:text-slate-400 text-sm">
          Loading…
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <p className="text-red-600 dark:text-red-400 font-medium">Order not found</p>
          <Link href="/orders" className="text-sm text-iris-600 dark:text-iris-400 hover:underline">
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="mb-6">
          <Link
            href="/orders"
            className="text-slate-500 hover:text-iris-600 dark:text-slate-400 dark:hover:text-iris-400 text-sm font-medium transition-colors"
          >
            ← Back to Orders
          </Link>
          <div className="flex items-center gap-3 mt-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Order #{order.onChainId}
            </h1>
            <span className={STATUS_COLORS[order.status] || "badge"}>{order.status}</span>
          </div>
        </div>

        {/* Status Progress */}
        <div className="card mb-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-5">
            Status Progress
          </h2>
          <div className="flex items-center gap-2">
            {STATUS_STEPS.map((s, i) => {
              const reached = i <= stepIndex;
              return (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      reached
                        ? "bg-iris-600 dark:bg-iris-500 text-white shadow-sm shadow-iris-600/30"
                        : "bg-slate-100 dark:bg-white/10 text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {reached ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:inline ${
                      reached
                        ? "text-slate-900 dark:text-white"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {s}
                  </span>
                  {i < STATUS_STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 rounded-full ${
                        i < stepIndex
                          ? "bg-iris-600 dark:bg-iris-500"
                          : "bg-slate-200 dark:bg-white/10"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {(order.status === "DISPUTED" || order.status === "RESOLVED") && (
            <div
              className={`mt-5 px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                order.status === "DISPUTED"
                  ? "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                  : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300"
              }`}
            >
              <span>{order.status === "DISPUTED" ? "Disputed — awaiting admin arbitration" : "Dispute resolved"}</span>
            </div>
          )}
        </div>

        {/* Order Details */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="card">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Order Details
            </h2>
            <dl className="space-y-3.5">
              {[
                ["Order ID", `#${order.onChainId}`],
                ["Amount", `${order.amount} ETH`],
                ["Status", order.status],
                ["Created", new Date(order.createdAt).toLocaleString()],
                ["Updated", new Date(order.updatedAt).toLocaleString()],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center gap-4">
                  <dt className="text-slate-500 dark:text-slate-400 text-sm">{k}</dt>
                  <dd className="text-slate-900 dark:text-white text-sm font-mono font-medium">
                    {k === "Status" ? (
                      <span className={STATUS_COLORS[v] || "badge"}>{v}</span>
                    ) : (
                      v
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="card">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              Parties
            </h2>
            <dl className="space-y-3.5">
              <div>
                <dt className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">
                  Buyer
                </dt>
                <dd className="text-slate-900 dark:text-white text-xs font-mono bg-slate-100 dark:bg-white/5 px-3 py-2 rounded-xl break-all">
                  {order.buyer}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">
                  Seller
                </dt>
                <dd className="text-slate-900 dark:text-white text-xs font-mono bg-slate-100 dark:bg-white/5 px-3 py-2 rounded-xl break-all">
                  {order.seller}
                </dd>
              </div>
              {order.txHash && (
                <div>
                  <dt className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">
                    Tx Hash
                  </dt>
                  <dd className="text-iris-600 dark:text-iris-400 text-xs font-mono bg-iris-50 dark:bg-iris-500/10 px-3 py-2 rounded-xl break-all">
                    {order.txHash}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Actions */}
        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Actions
          </h2>
          <div className="space-y-4">
            {order.status === "PENDING" && (
              <div className="flex flex-col gap-2.5">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Deposit funds to activate this escrow (Buyer only)
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    className="input-field font-mono text-sm"
                    placeholder="Transaction hash (0x...)"
                    value={txHashInput}
                    onChange={(e) => setTxHashInput(e.target.value)}
                  />
                  <button
                    className="btn-primary whitespace-nowrap text-sm"
                    disabled={actionLoading || !txHashInput}
                    onClick={() =>
                      runMutation(DEPOSIT, { orderId: order.id, txHash: txHashInput })
                    }
                  >
                    Record Deposit
                  </button>
                </div>
              </div>
            )}

            {order.status === "FUNDED" && (
              <div className="flex flex-wrap gap-3">
                <button
                  className="btn-primary text-sm"
                  disabled={actionLoading}
                  onClick={() => runMutation(FULFILL, { orderId: order.id })}
                >
                  Mark as Fulfilled (Seller)
                </button>
                <button
                  className="btn-danger text-sm"
                  disabled={actionLoading}
                  onClick={() => runMutation(DISPUTE, { orderId: order.id })}
                >
                  Raise Dispute
                </button>
              </div>
            )}

            {order.status === "FULFILLED" && (
              <div className="flex flex-wrap gap-3">
                <button
                  className="btn-primary text-sm"
                  disabled={actionLoading}
                  onClick={() => runMutation(RELEASE, { orderId: order.id })}
                >
                  Release Funds (Buyer)
                </button>
                <button
                  className="btn-danger text-sm"
                  disabled={actionLoading}
                  onClick={() => runMutation(DISPUTE, { orderId: order.id })}
                >
                  Raise Dispute
                </button>
              </div>
            )}

            {order.status === "DISPUTED" && (
              <div className="flex flex-col gap-2.5">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Admin: resolve dispute by selecting winner
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    className="input-field font-mono text-sm"
                    placeholder="Winner address (buyer or seller)"
                    value={winnerInput}
                    onChange={(e) => setWinnerInput(e.target.value)}
                  />
                  <button
                    className="btn-primary whitespace-nowrap text-sm"
                    disabled={actionLoading || !winnerInput}
                    onClick={() =>
                      runMutation(RESOLVE, { orderId: order.id, winner: winnerInput })
                    }
                  >
                    Resolve
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    className="text-xs font-medium text-iris-600 dark:text-iris-400 hover:underline cursor-pointer"
                    onClick={() => setWinnerInput(order.buyer)}
                  >
                    Use buyer: {order.buyer.slice(0, 10)}…
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    className="text-xs font-medium text-iris-600 dark:text-iris-400 hover:underline cursor-pointer"
                    onClick={() => setWinnerInput(order.seller)}
                  >
                    Use seller: {order.seller.slice(0, 10)}…
                  </button>
                </div>
              </div>
            )}

            {(order.status === "RELEASED" || order.status === "RESOLVED") && (
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                This order is finalized. No further actions available.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
