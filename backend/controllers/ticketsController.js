import Ticket from '../models/Ticket.js';
import mongoose from 'mongoose';

// Helper to generate ticket ID like TKT-1001 using an atomic counter
async function generateTicketId() {
  const coll = mongoose.connection.collection('counters');
  const result = await coll.findOneAndUpdate(
    { _id: 'ticketId' },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  const seq = result.value && result.value.seq ? result.value.seq : 1;
  const idNumber = 1000 + seq;
  return `TKT-${idNumber}`;
}

export async function createTicket(req, res, next) {
  try {
    const { customerName, customerEmail, subject, description } = req.body;
    if (!customerName || !customerEmail || !subject || !description) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const ticketId = await generateTicketId();
    const ticket = new Ticket({ ticketId, customerName, customerEmail, subject, description });
    await ticket.save();

    res.status(201).json({ success: true, ticket });
  } catch (err) {
    next(err);
  }
}

export async function getTickets(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { ticketId: regex },
        { customerName: regex },
        { customerEmail: regex },
        { subject: regex },
        { description: regex }
      ];
    }

    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .select('ticketId customerName customerEmail subject status createdAt')
      .exec();

    res.json(tickets);
  } catch (err) {
    next(err);
  }
}

export async function getMetrics(req, res, next) {
  try {
    const counts = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const total = await Ticket.countDocuments();

    const metrics = { Total: total, Open: 0, 'In Progress': 0, Closed: 0 };
    counts.forEach(c => {
      if (metrics[c._id] !== undefined) metrics[c._id] = c.count;
    });

    res.json(metrics);
  } catch (err) {
    next(err);
  }
}

export async function getTicketById(req, res, next) {
  try {
    const { ticketId } = req.params;
    const ticket = await Ticket.findOne({ ticketId }).exec();
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (err) {
    next(err);
  }
}

export async function updateTicket(req, res, next) {
  try {
    const { ticketId } = req.params;
    const { status, note } = req.body;

    const ticket = await Ticket.findOne({ ticketId }).exec();
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    let updated = false;
    if (status) {
      if (!['Open', 'In Progress', 'Closed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      ticket.status = status;
      updated = true;
    }

    if (note && note.trim() !== '') {
      ticket.notes.push({ text: note.trim(), createdAt: new Date() });
      updated = true;
    }

    if (updated) {
      await ticket.save();
    }

    res.json({ success: true, updatedAt: ticket.updatedAt });
  } catch (err) {
    next(err);
  }
}
