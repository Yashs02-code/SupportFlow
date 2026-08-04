import express from 'express';
import { body, validationResult } from 'express-validator';
import { createTicket, getTickets, getMetrics, getTicketById, updateTicket } from '../controllers/ticketsController.js';

const router = express.Router();

// Create ticket
router.post(
  '/',
  body('customerName').trim().notEmpty().withMessage('Customer name is required'),
  body('customerEmail').isEmail().withMessage('Valid email is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    return createTicket(req, res, next);
  }
);

// List tickets and search
router.get('/', getTickets);

// Metrics
router.get('/metrics', getMetrics);

// Get single ticket
router.get('/:ticketId', getTicketById);

// Update ticket (status or add note)
router.put('/:ticketId', async (req, res, next) => {
  // optional validations can be added
  return updateTicket(req, res, next);
});

export default router;
