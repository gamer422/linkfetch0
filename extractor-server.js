import express from "express";

// webstreamr internals
import { ExtractorRegistry } from "webstreamr/dist/extractors/ExtractorRegistry.js";
import { createContext } from "webstreamr/dist/context/createContext.js";

const app = express();
const PORT = 4000;

// Create extractor registry once
const extractorRegistry = new ExtractorRegistry();

app.get("/extract", async (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    // Create webstreamr execution context
    const ctx = await createContext();

    // Run webstreamr extraction
    const results = await extractorRegistry.handle(ctx, url);

    if (!results || results.length === 0) {
      return res.json({ source: url, streams: [] });
    }

    // Clean response
    res.json({
      source: url,
      count: results.length,
      streams: results.map(r => ({
        url: r.url.href,
        format: r.format,
        quality: r.meta?.quality || "unknown",
        headers: r.requestHeaders || {}
      }))
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Extraction failed" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ webstreamr backend running at http://localhost:${PORT}`);
});
