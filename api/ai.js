import { handleAIRequest } from "../src/lib/aiHandler.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const result = await handleAIRequest(req.body, process.env);
  return res.status(result.status).json(result.payload);
}
