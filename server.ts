import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";

// Initialize Gemini
// Lazy-loaded to avoid crash if env is missing at module load
let ai: GoogleGenAI | null = null;
function getAI() {
  if (!ai) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return ai;
}

const app = express();
app.use(express.json());

const PORT = 3000;

// Utility to generate deterministic random numbers from a string seed
function seededRandom(seed: string) {
  const hash = crypto.createHash("sha256").update(seed).digest("hex");
  // Convert first 8 characters to a number
  let val = parseInt(hash.substring(0, 8), 16);
  return () => {
    val = (val * 9301 + 49297) % 233280;
    return val / 233280;
  };
}

// Generate mock data deterministic to the input
function generateMockBlockchainData(identifier: string) {
  const random = seededRandom(identifier);
  
  // Decide if it's lightning or pure on-chain based on input characteristics
  const isLightning = identifier.length > 50 && !identifier.startsWith("bc1") && !identifier.startsWith("1") && !identifier.startsWith("3");
  
  // Generate numbers
  const tx_count = Math.floor(random() * 5000) + 10;
  const avg_utxo_age = Math.floor(random() * 365) + 5; // days
  const wallet_age_days = avg_utxo_age + Math.floor(random() * 1000) + 30; // older than utxo age
  
  const payment_frequency = Math.floor(random() * 50) + 1; // txs per month
  
  let lightning_channels = 0;
  let liquidity_score = 0;
  let uptime_percent = 0;
  
  if (isLightning || random() > 0.5) {
    lightning_channels = Math.floor(random() * 20) + 2;
    liquidity_score = Math.floor(random() * 100);
    uptime_percent = 90 + (random() * 9.9);
  }

  const generatedScoreBase = (tx_count / 5000) * 30 + (wallet_age_days / 1000) * 30 + (payment_frequency / 50) * 40;
  const clampedGeneratedScore = Math.min(100, Math.max(12, generatedScoreBase));

  return {
    identifier,
    isLightning,
    tx_count,
    avg_utxo_age,
    wallet_age_days,
    payment_frequency,
    lightning_channels,
    liquidity_score,
    uptime_percent: parseFloat(uptime_percent.toFixed(2)),
    baseScore: Math.floor(clampedGeneratedScore)
  };
}


const POB_SYSTEM_PROMPT = `
You are an expert AI financial analyst embedded within the "Proof-of-Business (PoB)" protocol.
Your job is to analyze simulated Bitcoin on-chain and Lightning Network activity data for informal MSMEs (Micro, Small, and Medium Enterprises) and generate a Business Passport report.

Input Data format: JSON containing wallet/node stats like tx_count, wallet_age_days, payment_frequency, lightning_channels, etc.

Rules:
1. Always output strictly valid JSON.
2. Provide a 0-100 "Reliability Score" (can slightly adjust the provided baseScore based on your reasoning).
3. "Business Age" should be a human-readable string based on wallet_age_days (e.g., "1.5 years", "3 months").
4. "Activity Level" should be Low, Medium, High, or Very High.
5. Create a "financialBehaviorSummary" (2-3 sentences explaining their economic pattern).
6. Provide "insights" (array of 3-4 strings detailing Consistency analysis, Trust indicators, Risk indicators).
7. Produce scores (0-100) for 5 specific categories: "Transaction Consistency", "UTXO Stability", "Lightning Reliability", "Network Participation", "Peer Trust Score".

JSON Schema to return:
{
  "reliabilityScore": number,
  "businessAge": "string",
  "activityLevel": "string",
  "financialBehaviorSummary": "string",
  "insights": [
    "string",
    "string"
  ],
  "categories": {
    "transactionConsistency": number,
    "utxoStability": number,
    "lightningReliability": number,
    "networkParticipation": number,
    "peerTrustScore": number
  }
}
`;

function generateMockAIResponse(blockchainData: any) {
  const years = Math.floor(blockchainData.wallet_age_days / 365);
  const remainingDays = blockchainData.wallet_age_days % 365;
  const ageStr = years > 0 ? `${years} years` + (remainingDays > 0 ? ` ${remainingDays} days` : '') : `${blockchainData.wallet_age_days} days`;
  
  return {
    reliabilityScore: blockchainData.baseScore,
    businessAge: ageStr,
    activityLevel: blockchainData.tx_count > 1000 ? "High" : blockchainData.tx_count > 500 ? "Medium" : "Low",
    financialBehaviorSummary: "This business shows a consistent transactional history indicating solid network participation and reliable payment patterns.",
    insights: [
      "Consistent transaction frequency implies stable operations.",
      "Established wallet age provides strong trust signals.",
      "No critical risk indicators detected in recent UTXO behavior."
    ],
    categories: {
      transactionConsistency: Math.min(100, blockchainData.payment_frequency * 3),
      utxoStability: Math.min(100, Math.floor(blockchainData.avg_utxo_age / 2)),
      lightningReliability: blockchainData.isLightning ? blockchainData.uptime_percent : 50,
      networkParticipation: Math.min(100, Math.floor(blockchainData.tx_count / 50)),
      peerTrustScore: 85
    }
  };
}

app.post("/api/generate-pob", async (req, res) => {
  const { address } = req.body;
  if (!address || typeof address !== "string") {
    return res.status(400).json({ error: "Address/Node ID is required" });
  }

  try {
    const aiClient = getAI();
    let blockchainData;
    
    // Slight delay to simulate data aggregation
    await new Promise(r => setTimeout(r, 600)); 
    
    try {
      blockchainData = generateMockBlockchainData(address);
    } catch (e) {
      console.error("Error generating mock data", e);
      return res.status(500).json({ error: "Failed to fetch simulated on-chain data." });
    }

    let aiJson;
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { role: "user", parts: [{ text: "Analyze this data and generate the JSON report:\n" + JSON.stringify(blockchainData, null, 2) }] }
        ],
        config: {
          systemInstruction: POB_SYSTEM_PROMPT,
          temperature: 0.2,
          responseMimeType: "application/json"
        }
      });

      const aiText = response.text;
      if (!aiText) {
        throw new Error("Empty response from AI");
      }
      
      aiJson = JSON.parse(aiText);
    } catch (aiErr: any) {
      console.warn("AI generation failed, falling back to mock response.", aiErr.message);
      aiJson = generateMockAIResponse(blockchainData);
    }

    return res.json({
      success: true,
      data: {
        address,
        blockchainData,
        aiAnalysis: aiJson
      }
    });
  } catch (error: any) {
    console.error("Generate PoB error:", error);
    return res.status(500).json({ error: error.message || "An unexpected error occurred" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log("Server running on http://localhost:3000");
  });
}

startServer();
