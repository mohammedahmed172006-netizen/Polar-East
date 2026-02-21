import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("governance.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS constitution (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_number TEXT,
    title TEXT,
    content TEXT,
    version INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    responsibilities TEXT,
    authority_level INTEGER
  );

  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT,
    email TEXT UNIQUE,
    role_id INTEGER,
    department_id INTEGER,
    attendance_count INTEGER DEFAULT 0,
    commitment_score REAL DEFAULT 100.0,
    status TEXT DEFAULT 'active',
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(role_id) REFERENCES roles(id),
    FOREIGN KEY(department_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    assigned_to INTEGER,
    deadline DATETIME,
    status TEXT DEFAULT 'pending',
    impact_score INTEGER DEFAULT 5,
    FOREIGN KEY(assigned_to) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    level INTEGER, -- 1: Verbal, 2: Written, 3: Final, 4: Suspension, 5: Removal
    reason TEXT,
    issued_by INTEGER,
    issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS rewards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    type TEXT,
    reason TEXT,
    points INTEGER,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS membership_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    is_open BOOLEAN DEFAULT 0,
    start_date DATETIME,
    end_date DATETIME,
    criteria TEXT
  );

  CREATE TABLE IF NOT EXISTS research_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    leader_id INTEGER,
    status TEXT,
    progress INTEGER DEFAULT 0,
    timeline TEXT,
    FOREIGN KEY(leader_id) REFERENCES members(id)
  );

  -- Seed initial data if empty
  INSERT OR IGNORE INTO departments (name, description) VALUES 
    ('Technical Team', 'Handles IT and infrastructure'),
    ('Academic & Moral Support', 'Member wellbeing and academic guidance'),
    ('Scientific Research Division', 'Core research activities');

  INSERT OR IGNORE INTO roles (name, responsibilities, authority_level) VALUES 
    ('President', 'Overall leadership and strategy', 10),
    ('Vice President', 'Supports president and oversees sections', 9),
    ('Section Head', 'Manages specific department', 7),
    ('Member', 'General association member', 1);

  INSERT OR IGNORE INTO membership_config (id, is_open) VALUES (1, 0);

  -- Seed some members if table is empty
  INSERT INTO members (full_name, email, role_id, department_id, commitment_score)
  SELECT 'Ahmed Salem', 'ahmed@academic.org', 1, 1, 98.5
  WHERE NOT EXISTS (SELECT 1 FROM members WHERE email = 'ahmed@academic.org');

  INSERT INTO members (full_name, email, role_id, department_id, commitment_score)
  SELECT 'Sarah Chen', 'sarah@academic.org', 3, 3, 92.0
  WHERE NOT EXISTS (SELECT 1 FROM members WHERE email = 'sarah@academic.org');

  INSERT INTO members (full_name, email, role_id, department_id, commitment_score)
  SELECT 'John Doe', 'john@academic.org', 4, 2, 75.0
  WHERE NOT EXISTS (SELECT 1 FROM members WHERE email = 'john@academic.org');

  -- Seed some tasks
  INSERT INTO tasks (title, description, assigned_to, deadline, status)
  SELECT 'Research Proposal', 'Submit the Q1 research proposal', 2, '2026-03-01', 'pending'
  WHERE NOT EXISTS (SELECT 1 FROM tasks WHERE title = 'Research Proposal');
`);

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/stats", (req, res) => {
    const memberCount = db.prepare("SELECT COUNT(*) as count FROM members").get() as any;
    const taskCount = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'pending'").get() as any;
    const warningCount = db.prepare("SELECT COUNT(*) as count FROM warnings").get() as any;
    const avgCommitment = db.prepare("SELECT AVG(commitment_score) as avg FROM members").get() as any;

    res.json({
      members: memberCount.count,
      pendingTasks: taskCount.count,
      activeWarnings: warningCount.count,
      avgCommitment: avgCommitment.avg || 0
    });
  });

  app.get("/api/members", (req, res) => {
    const members = db.prepare(`
      SELECT m.*, r.name as role_name, d.name as department_name 
      FROM members m
      LEFT JOIN roles r ON m.role_id = r.id
      LEFT JOIN departments d ON m.department_id = d.id
    `).all();
    res.json(members);
  });

  app.post("/api/members", (req, res) => {
    const { full_name, email, role_id, department_id } = req.body;
    try {
      const info = db.prepare("INSERT INTO members (full_name, email, role_id, department_id) VALUES (?, ?, ?, ?)").run(full_name, email, role_id, department_id);
      res.json({ id: info.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.get("/api/constitution", (req, res) => {
    const articles = db.prepare("SELECT * FROM constitution ORDER BY article_number ASC").all();
    res.json(articles);
  });

  app.get("/api/warnings", (req, res) => {
    const warnings = db.prepare(`
      SELECT w.*, m.full_name as member_name 
      FROM warnings w
      JOIN members m ON w.member_id = m.id
      ORDER BY issued_at DESC
    `).all();
    res.json(warnings);
  });

  app.post("/api/warnings", (req, res) => {
    const { member_id, level, reason, issued_by } = req.body;
    const info = db.prepare("INSERT INTO warnings (member_id, level, reason, issued_by) VALUES (?, ?, ?, ?)").run(member_id, level, reason, issued_by);
    
    // Impact commitment score
    const penalty = level * 5;
    db.prepare("UPDATE members SET commitment_score = MAX(0, commitment_score - ?) WHERE id = ?").run(penalty, member_id);
    
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/tasks", (req, res) => {
    const tasks = db.prepare(`
      SELECT t.*, m.full_name as assigned_name 
      FROM tasks t
      LEFT JOIN members m ON t.assigned_to = m.id
    `).all();
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const { title, description, assigned_to, deadline, impact_score } = req.body;
    const info = db.prepare("INSERT INTO tasks (title, description, assigned_to, deadline, impact_score) VALUES (?, ?, ?, ?, ?)").run(title, description, assigned_to, deadline, impact_score);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/research", (req, res) => {
    const projects = db.prepare(`
      SELECT p.*, m.full_name as leader_name 
      FROM research_projects p
      JOIN members m ON p.leader_id = m.id
    `).all();
    res.json(projects);
  });

  app.get("/api/roles", (req, res) => {
    const roles = db.prepare("SELECT * FROM roles").all();
    res.json(roles);
  });

  app.get("/api/departments", (req, res) => {
    const depts = db.prepare("SELECT * FROM departments").all();
    res.json(depts);
  });

  app.get("/api/membership-status", (req, res) => {
    const config = db.prepare("SELECT * FROM membership_config WHERE id = 1").get();
    res.json(config);
  });

  app.post("/api/membership-status", (req, res) => {
    const { is_open, start_date, end_date, criteria } = req.body;
    db.prepare("UPDATE membership_config SET is_open = ?, start_date = ?, end_date = ?, criteria = ? WHERE id = 1")
      .run(is_open ? 1 : 0, start_date, end_date, criteria);
    res.json({ success: true });
  });

  // Vite integration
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

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
