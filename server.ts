import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Initialize Firebase Web SDK using applet configuration
  let db: any = null;
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const fbConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      const firebaseApp = initializeApp({
        apiKey: fbConfig.apiKey,
        authDomain: fbConfig.authDomain,
        projectId: fbConfig.projectId,
        storageBucket: fbConfig.storageBucket,
        messagingSenderId: fbConfig.messagingSenderId,
        appId: fbConfig.appId,
      });
      db = getFirestore(firebaseApp, fbConfig.firestoreDatabaseId || "(default)");
      console.log("Firebase Firestore Web SDK initialized successfully!");
    } else {
      console.warn("firebase-applet-config.json not found. Falling back to local file.");
    }
  } catch (error) {
    console.error("Error initializing Firebase Web SDK, using local fallback", error);
  }

  const DB_FILE = path.join(process.cwd(), "cloud_db.json");

  // Helper to read database
  const readDB = () => {
    if (!fs.existsSync(DB_FILE)) {
      return {};
    }
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    } catch (e) {
      return {};
    }
  };

  // Helper to write database
  const writeDB = (data: any) => {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    } catch (e) {
      console.error("Error writing to cloud DB file", e);
    }
  };

  // API Routes
  app.post("/api/sync", async (req, res) => {
    const { tournamentId, payload } = req.body;
    if (!tournamentId || !payload) {
      return res.status(400).json({ error: "Missing tournamentId or payload" });
    }

    if (db) {
      try {
        const docRef = doc(db, "tournaments", tournamentId);
        await setDoc(docRef, {
          payload,
          updatedAt: new Date().toISOString(),
        });
        return res.json({ success: true, message: "Data successfully synchronized to Firebase Cloud! ⚡" });
      } catch (e: any) {
        console.error("Firebase Firestore sync failed, falling back to local file. Error:", e);
      }
    }

    const dbData = readDB();
    dbData[tournamentId] = {
      payload,
      updatedAt: new Date().toISOString(),
    };
    writeDB(dbData);

    res.json({ success: true, message: "Data successfully synchronized to Cloud!" });
  });

  app.get("/api/restore/:tournamentId", async (req, res) => {
    const { tournamentId } = req.params;

    if (db) {
      try {
        const docRef = doc(db, "tournaments", tournamentId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          return res.json({ success: true, payload: data.payload });
        } else {
          console.log(`Tournament "${tournamentId}" not found in Firestore. Trying local fallback.`);
        }
      } catch (e: any) {
        console.error("Firebase Firestore restore failed, falling back to local. Error:", e);
      }
    }

    const dbData = readDB();

    if (!dbData[tournamentId]) {
      return res.status(404).json({ error: `Tournament ID "${tournamentId}" was not found in Cloud database.` });
    }

    res.json({ success: true, payload: dbData[tournamentId].payload });
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
