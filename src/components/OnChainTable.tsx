import { ExternalLink } from "lucide-react";

interface OnChainTableProps {
  txs: { hash: string; value: number; timeStamp: number }[];
}

export default function OnChainTable({ txs }: OnChainTableProps) {
  return (
    <div id="on-chain-table" className="bg-zinc-900 p-6 rounded-2xl border border-white/5 overflow-hidden">
      <h2 className="text-xl font-bold mb-6 text-emerald-400">Recent USDC Transactions</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="text-zinc-500 border-b border-zinc-800">
              <th className="pb-4 font-medium">Transaction Hash</th>
              <th className="pb-4 font-medium">Amount (USDC)</th>
              <th className="pb-4 font-medium text-right">Date & Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {txs.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-8 text-center text-zinc-500">No transactions found</td>
              </tr>
            ) : (
              txs.map(tx => (
                <tr key={tx.hash} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-zinc-400 truncate max-w-[120px] md:max-w-xs">
                        {tx.hash}
                      </span>
                      <a 
                        href={`https://basescan.org/tx/${tx.hash}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-zinc-600 hover:text-emerald-400 transition-colors"
                      >
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="font-semibold text-zinc-200">
                      {tx.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="py-4 text-right text-zinc-400">
                    {new Date(tx.timeStamp * 1000).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
