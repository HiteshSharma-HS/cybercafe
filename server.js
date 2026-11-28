"use strict";

const path = require("path");
const fs = require("fs");
const express = require("express");
const { Store } = require("./src/store");
const { buildApi } = require("./src/api");
const { injectBridge } = require("./src/page");

const PORT = Number(process.env.PORT) || 3000;
// 127.0.0.1 = only this computer. Set HOST=0.0.0.0 to let other PCs on your network open it.
const HOST = process.env.HOST || "127.0.0.1";
const DATA_FILE = process.env.DB_FILE || path.join(__dirname, "data", "db.json");
const PUBLIC_DIR = path.join(__dirname, "public");

function createApp(store, publicDir = PUBLIC_DIR) {
  const app = express();
  app.disable("x-powered-by");

  app.use("/api", express.json({ limit: "5mb" }), (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", buildApi(store));

  // The website itself. index.html is served with the live database contents
  // and the bridge added in memory; the files in /public are never edited.
  app.get(["/", "/index.html"], (req, res, next) => {
    fs.readFile(path.join(publicDir, "index.html"), "utf8", (err, html) => {
      if (err) return next(err);
      res
        .set({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" })
        .send(injectBridge(html, store.snapshot()));
    });
  });

  // style.css, script.js and any other static files
  app.use(express.static(publicDir, { index: false }));

  // Errors -> clean JSON
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({
      error: status >= 500 ? "Internal server error" : err.message,
      ...(err.extra || {}),
    });
  });

  return app;
}

if (require.main === module) {
  const store = new Store(DATA_FILE);
  const app = createApp(store);
  const server = app.listen(PORT, HOST, () => {
    console.log("");
    console.log("  CyberDesk is running");
    console.log(`  Open:     http://localhost:${PORT}`);
    console.log(`  Database: ${DATA_FILE}`);
    console.log("  Stop:     press Ctrl + C");
    console.log("");
  });
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Close the other program, or start on another port (see README).`);
    } else {
      console.error(err);
    }
    process.exit(1);
  });
}

module.exports = { createApp };
