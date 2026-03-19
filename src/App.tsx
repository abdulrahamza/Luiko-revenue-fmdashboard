import React, { useEffect, useState } from "react";
import { Wallet, TrendingUp, History, RefreshCw, AlertCircle } from "lucide-react";
import RevenueChart from "./components/RevenueChart";
import OnChainTable from "./components/OnChainTable";
import { motion } from "motion/react";

interface Tx {
  hash: string;
  value: number;
  timeStamp: number;
}

interface DashboardData {
  txs: Tx[];
  totalRevenue: number;
  wallet: string;
}

export default function App() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/revenue");
      const result = await res.json();
      
      if (!res.ok) {
        throw new Error(result.details || result.error || "Failed to fetch data");
      }
      
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          <p className="text-zinc-400 font-medium">Fetching on-chain data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white selection:bg-emerald-500/30">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <header className="mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div>
              <h1 id="dashboard-title" className="text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
                lauki.ai Revenue
              </h1>
              <p className="text-zinc-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Live verifiable revenue on Base
              </p>
            </div>
            <button 
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-white/5 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </motion.div>
        </header>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Configuration Required</p>
              <p className="text-sm opacity-90">{error}</p>
              <p className="text-xs mt-2 text-red-500/70">
                Go to Settings (⚙️) → Secrets and add MORALIS_API_KEY and REVENUE_WALLET.
              </p>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard 
            title="Total Revenue" 
            value={`$${data?.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}`} 
            icon={<TrendingUp className="w-5 h-5 text-emerald-400" />}
            delay={0.1}
          />
          <StatCard 
            title="Transactions" 
            value={data?.txs.length.toString() || '0'} 
            icon={<History className="w-5 h-5 text-blue-400" />}
            delay={0.2}
          />
          <StatCard 
            title="Revenue Wallet" 
            value={data?.wallet || 'Not Configured'} 
            icon={<Wallet className="w-5 h-5 text-purple-400" />}
            isAddress
            delay={0.3}
          />
        </div>

        {data && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <RevenueChart txs={data.txs} />
            <OnChainTable txs={data.txs} />
          </motion.div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, isAddress, delay }: { title: string, value: string, icon: React.ReactNode, isAddress?: boolean, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-zinc-500 text-sm font-medium uppercase tracking-wider">{title}</p>
        <div className="p-2 bg-zinc-800 rounded-lg border border-white/5">
          {icon}
        </div>
      </div>
      <h2 className={`font-bold text-zinc-100 ${isAddress ? 'text-xs break-all font-mono opacity-60' : 'text-3xl'}`}>
        {value}
      </h2>
    </motion.div>
  );
}
