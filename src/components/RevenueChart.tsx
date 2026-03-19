import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface RevenueChartProps {
  txs: { value: number; timeStamp: number }[];
}

export default function RevenueChart({ txs }: RevenueChartProps) {
  const data = [...txs]
    .sort((a, b) => a.timeStamp - b.timeStamp)
    .map(tx => ({
      date: new Date(tx.timeStamp * 1000).toLocaleDateString(),
      amount: tx.value
    }));

  // Aggregate by date for the chart
  const aggregatedData = data.reduce((acc: any[], curr) => {
    const existing = acc.find(item => item.date === curr.date);
    if (existing) {
      existing.amount += curr.amount;
    } else {
      acc.push({ ...curr });
    }
    return acc;
  }, []);

  return (
    <div id="revenue-chart" className="bg-zinc-900 p-6 rounded-2xl mb-12 border border-white/5">
      <h2 className="text-xl font-bold mb-6 text-emerald-400">Revenue Over Time (USDC)</h2>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={aggregatedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#666" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#666" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
              itemStyle={{ color: '#34d399' }}
            />
            <Line 
              type="monotone" 
              dataKey="amount" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
