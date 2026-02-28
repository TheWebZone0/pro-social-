import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    discount INTEGER DEFAULT 0,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clientName TEXT NOT NULL,
    phoneNumber TEXT NOT NULL,
    email TEXT,
    serviceId INTEGER,
    serviceName TEXT,
    notes TEXT,
    status TEXT DEFAULT 'pending',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (serviceId) REFERENCES services (id)
  );
`);

// Seed initial services if empty
const serviceCount = db.prepare("SELECT COUNT(*) as count FROM services").get() as { count: number };
if (serviceCount.count === 0) {
  const insert = db.prepare("INSERT INTO services (name, description, price, discount, image) VALUES (?, ?, ?, ?, ?)");
  insert.run("Instagram Followers", "High-quality real active followers for your profile.", 15.99, 10, "https://images.unsplash.com/photo-1611262588024-d12430b98920?w=400&h=400&fit=crop");
  insert.run("Facebook Page Likes", "Boost your page credibility with real likes.", 12.50, 0, "https://images.unsplash.com/photo-1562577309-4932fdd64cd1?w=400&h=400&fit=crop");
  insert.run("TikTok Views", "Viral growth for your TikTok videos.", 5.00, 20, "https://images.unsplash.com/photo-1611605698335-8b1569810432?w=400&h=400&fit=crop");
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = 3000;

  // API Routes
  app.get("/api/services", (req, res) => {
    const services = db.prepare("SELECT * FROM services").all();
    res.json(services);
  });

  app.post("/api/services", (req, res) => {
    const { name, description, price, discount, image } = req.body;
    const info = db.prepare("INSERT INTO services (name, description, price, discount, image) VALUES (?, ?, ?, ?, ?)")
      .run(name, description, price, discount || 0, image);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/services/:id", (req, res) => {
    const { id } = req.params;
    const { name, description, price, discount, image } = req.body;
    db.prepare("UPDATE services SET name = ?, description = ?, price = ?, discount = ?, image = ? WHERE id = ?")
      .run(name, description, price, discount, image, id);
    res.json({ success: true });
  });

  app.delete("/api/services/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM services WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/orders", (req, res) => {
    const orders = db.prepare("SELECT * FROM orders ORDER BY createdAt DESC").all();
    res.json(orders);
  });

  app.post("/api/orders", (req, res) => {
    const { clientName, phoneNumber, email, serviceId, serviceName, notes } = req.body;
    const info = db.prepare("INSERT INTO orders (clientName, phoneNumber, email, serviceId, serviceName, notes) VALUES (?, ?, ?, ?, ?, ?)")
      .run(clientName, phoneNumber, email, serviceId, serviceName, notes);
    res.json({ id: info.lastInsertRowid });
  });

  app.patch("/api/orders/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true });
  });

  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    if (email === "admin@gmail.com" && password === "admin123") {
      res.json({ success: true, token: "fake-jwt-token" });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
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
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
