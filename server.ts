import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Route to fetch revenue data from Moralis
  app.get("/api/revenue", async (req, res) => {
    const wallet = process.env.REVENUE_WALLET;
    const apiKey = process.env.MORALIS_API_KEY;

    console.log(`[API] Revenue request received. Wallet configured: ${!!wallet}, API Key configured: ${!!apiKey}`);

    if (!wallet || !apiKey) {
      return res.status(400).json({ 
        error: "Missing configuration", 
        details: "Please set REVENUE_WALLET and MORALIS_API_KEY in Settings > Secrets." 
      });
    }

    try {
      const response = await fetch(
        `https://deep-index.moralis.io/api/v2/${wallet}/erc20/transfers?chain=base`,
        { 
          headers: { "X-API-Key": apiKey }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Moralis API error: ${response.statusText}`);
      }

      const data = await response.json();

      // Filter only incoming USDC (0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 on Base)
      const USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913".toLowerCase();
      
      const txs = data.result
        .filter(
          (tx: any) =>
            tx.to_address.toLowerCase() === wallet.toLowerCase() &&
            tx.token_address.toLowerCase() === USDC_ADDRESS
        )
        .map((tx: any) => ({
          hash: tx.transaction_hash,
          value: Number(tx.value) / 10 ** Number(tx.decimals),
          timeStamp: Math.floor(new Date(tx.block_timestamp).getTime() / 1000)
        }));

      const totalRevenue = txs.reduce((sum: number, tx: any) => sum + tx.value, 0);

      res.json({ txs, totalRevenue, wallet });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch revenue data" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Startup Config - Wallet: ${!!process.env.REVENUE_WALLET}, API Key: ${!!process.env.MORALIS_API_KEY}`);
  });
}

startServer();
