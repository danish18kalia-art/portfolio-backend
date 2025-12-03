const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter);

async function init() {
  await db.read();
  db.data ||= { users: [], projects: [], services: [], contacts: [] };
  await db.write();
}
init();

function createCrudRoutes(name) {
  app.get(`/api/${name}`, async (req, res) => {
    await db.read();
    res.json(db.data[name]);
  });
  app.get(`/api/${name}/:id`, async (req, res) => {
    await db.read();
    const item = db.data[name].find(i => i.id === req.params.id);
    if (!item) return res.status(404).json({message:'Not found'});
    res.json(item);
  });
  app.post(`/api/${name}`, async (req, res) => {
    await db.read();
    const item = { id: nanoid(), ...req.body };
    db.data[name].push(item);
    await db.write();
    res.status(201).json(item);
  });
  app.put(`/api/${name}/:id`, async (req, res) => {
    await db.read();
    const idx = db.data[name].findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({message:'Not found'});
    db.data[name][idx] = { ...db.data[name][idx], ...req.body };
    await db.write();
    res.json(db.data[name][idx]);
  });
  app.delete(`/api/${name}/:id`, async (req, res) => {
    await db.read();
    db.data[name] = db.data[name].filter(i => i.id !== req.params.id);
    await db.write();
    res.json({message:'deleted'});
  });
}

['users','projects','services','contacts'].forEach(createCrudRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port', PORT));
