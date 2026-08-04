import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const TicketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true, required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Open', 'In Progress', 'Closed'], default: 'Open' },
  notes: { type: [NoteSchema], default: [] }
}, { timestamps: true });

const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);
export default Ticket;
