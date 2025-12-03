const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");

// Add contact message (public)
router.post("/", async (req, res) => {
  const { name, email, message } = req.body;
  const contact = await Contact.create({ name, email, message });
  res.status(201).json(contact);
});

module.exports = router;
