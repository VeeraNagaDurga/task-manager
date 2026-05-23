const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const router = express.Router();

// In-memory stores
const users = []; // { id, name, email, passwordHash }
const tasks = []; // { id, title, description, completed, user }
let userId = 1;
let taskId = 1;

function genId() {
  return String(Date.now()) + Math.floor(Math.random() * 1000);
}

// Helper middleware to protect routes
function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    const user = users.find((u) => u.id === decoded.id);
    if (!user) return res.status(401).json({ message: 'Not authorized' });
    req.user = { id: user.id, name: user.name, email: user.email };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid' });
  }
}

// Register
router.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
  if (users.find((u) => u.email === email)) return res.status(400).json({ message: 'Email already in use' });
  const passwordHash = await bcrypt.hash(password, 10);
  const id = genId();
  users.push({ id, name, email, passwordHash });
  const token = jwt.sign({ id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
  res.json({ token, user: { id, name, email } });
});

// Login
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Tasks routes (protected)
router.get('/tasks', protect, (req, res) => {
  const userTasks = tasks.filter((t) => t.user === req.user.id).sort((a,b)=>b.createdAt-a.createdAt);
  res.json(userTasks);
});

router.post('/tasks', protect, (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ message: 'Title required' });
  const t = { _id: genId(), title, description: description||'', completed: false, user: req.user.id, createdAt: Date.now() };
  tasks.push(t);
  res.status(201).json(t);
});

router.put('/tasks/:id', protect, (req, res) => {
  const t = tasks.find((x) => x._id === req.params.id && x.user === req.user.id);
  if (!t) return res.status(404).json({ message: 'Task not found' });
  const { title, description, completed } = req.body;
  if (title !== undefined) t.title = title;
  if (description !== undefined) t.description = description;
  if (completed !== undefined) t.completed = completed;
  res.json(t);
});

router.delete('/tasks/:id', protect, (req, res) => {
  const idx = tasks.findIndex((x) => x._id === req.params.id && x.user === req.user.id);
  if (idx === -1) return res.status(404).json({ message: 'Task not found' });
  tasks.splice(idx,1);
  res.json({ message: 'Deleted' });
});

module.exports = router;
