import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import ticketsRouter from './routes/tickets.js';
import Ticket from './models/Ticket.js';
import errorHandler from './middleware/errorHandler.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/tickets', ticketsRouter);

// Serve static assets from React client build only in production.
// In development the frontend is served by Vite on a different port,
// so avoid trying to serve a missing build (which caused ENOENT -> 500).
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(frontendBuildPath));

  // Fallback index.html for React SPA router
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
} else {
  // Simple health/info route in development to avoid sendFile errors
  app.get('/', (req, res) => {
    res.send('API is running. Frontend dev server typically runs on http://localhost:5173');
  });
}

// Error handler
app.use(errorHandler);

// Start server after DB connection
connectDB()
  .then(async () => {
    // Seed sample data if empty
    try {
      const count = await Ticket.countDocuments();
      if (count === 0) {
        console.log('Seeding initial tickets...');
        const seeded = await Ticket.create([
          {
            ticketId: 'TKT-1001',
            customerName: 'Alice Vance',
            customerEmail: 'alice@example.com',
            subject: 'Cannot log in to portal',
            description: 'I keep getting a 403 error when trying to access my dashboard. I have tried clearing my cache.',
            status: 'Open',
            notes: []
          },
          {
            ticketId: 'TKT-1002',
            customerName: 'Bob Smith',
            customerEmail: 'bob@example.com',
            subject: 'Payment pending for order #543',
            description: 'My credit card was charged but the order status is still showing as pending. Please verify my payment.',
            status: 'In Progress',
            notes: [ { text: 'Checked with billing gateway, transaction was approved but webhook timed out.' }, { text: 'Contacted Bob to confirm we are processing it manually.' } ]
          },
          {
            ticketId: 'TKT-1003',
            customerName: 'Charlie Brown',
            customerEmail: 'charlie@example.com',
            subject: 'API integration support',
            description: 'We need help setting up the webhook notifications. Is there an endpoint we can test with?',
            status: 'Closed',
            notes: [ { text: 'Shared webhook documentation and testing sandbox URL.' }, { text: 'Customer confirmed everything is working, closing the issue.' } ]
          }
        ]);
        // Initialize the ticketId counter so future generated IDs are unique
        try {
          const maxId = seeded
            .map((t) => {
              const parts = (t.ticketId || '').split('-');
              return parts.length > 1 ? parseInt(parts[1], 10) : 1000;
            })
            .reduce((a, b) => Math.max(a, b), 1000);
          const seq = Math.max(0, maxId - 1000);
          await mongoose.connection.collection('counters').updateOne(
            { _id: 'ticketId' },
            { $set: { seq } },
            { upsert: true }
          );
        } catch (e) {
          console.error('Failed to initialize ticketId counter', e);
        }
      }
    } catch (err) {
      console.error('Seeding error', err);
    }

    // Ensure ticketId counter is at least the max existing ticket number
    try {
      const tickets = await Ticket.find().select('ticketId').exec();
      if (tickets && tickets.length > 0) {
        const maxId = tickets
          .map((t) => {
            const parts = (t.ticketId || '').split('-');
            return parts.length > 1 ? parseInt(parts[1], 10) : 1000;
          })
          .reduce((a, b) => Math.max(a, b), 1000);
        const desiredSeq = Math.max(0, maxId - 1000);
        const coll = mongoose.connection.collection('counters');
        const existing = await coll.findOne({ _id: 'ticketId' });
        const currentSeq = existing && existing.seq ? existing.seq : 0;
        if (currentSeq < desiredSeq) {
          await coll.updateOne({ _id: 'ticketId' }, { $set: { seq: desiredSeq } }, { upsert: true });
        }
      }
    } catch (e) {
      console.error('Failed to ensure ticketId counter', e);
    }

    // Automatic port fallback: if PORT is taken, try the next available port
    let attemptPort = PORT;
    const maxAttempts = 10;
    let attempts = 0;

    const tryListen = () => {
      const server = app.listen(attemptPort, () => {
        console.log(`Server is running on http://localhost:${attemptPort}`);
      });

      server.on('error', (err) => {
        if (err && err.code === 'EADDRINUSE' && attempts < maxAttempts) {
          console.log(`Port ${attemptPort} is in use, trying port ${attemptPort + 1}...`);
          attemptPort++;
          attempts++;
          tryListen();
        } else if (err && err.code === 'EADDRINUSE') {
          console.error(`Could not find an available port after ${maxAttempts} attempts starting from port ${PORT}.`);
          process.exit(1);
        } else {
          console.error('Server error:', err);
          process.exit(1);
        }
      });
    };

    tryListen();
  })
  .catch((err) => {
    console.error('Failed to start server', err);
    process.exit(1);
  });
