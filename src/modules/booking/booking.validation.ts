import z from 'zod';

export const createTicketBookingValidation = z.object({
  body: z.object({
    event_id: z
      .number()
      .int('Event ID must be an integer')
      .positive('Event ID must be greater than 0'),

    tickets_booked: z
      .number()
      .int('Tickets booked must be an integer')
      .positive('At least one ticket must be booked'),
  }),
});

export const BookingValidation = {
  createTicketBookingValidation,
};
