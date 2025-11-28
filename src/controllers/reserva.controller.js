const Reserva = require('../models/reserva.model');
const Mesa = require('../models/mesa.model');
const { sendReservationEmail } = require('../utils/mailer');

// GET /reservas
const getReservas = async (_req, res) => {
  try {
    const reservas = await Reserva.find().populate('cliente mesa').lean();
    res.json(reservas);
  } catch (error) {
    console.error('[reservas:list] error', error);
    res.status(500).json({ message: 'Error getting reservas' });
  }
};

// POST /reservas
const createReserva = async (req, res) => {
  try {
    const {
      cliente,
      clienteNombre,
      correoCliente,
      mesa,
      fechaHoraReserva,
      duracionMinutos,
      estado,
      correoConfirmacionEnviado,
    } = req.body;
    const reserva = await Reserva.create({
      cliente: cliente || undefined,
      clienteNombre: clienteNombre || undefined,
      correoCliente: correoCliente || undefined,
      mesa,
      fechaHoraReserva,
      duracionMinutos,
      estado,
      correoConfirmacionEnviado,
    });

    // Libre -> Reservada si la reserva nace confirmada
    if (estado === 'CONFIRMADA' && mesa) {
      const mesaDoc = await Mesa.findById(mesa);
      if (mesaDoc && mesaDoc.estado !== 'OCUPADA') {
        mesaDoc.estado = 'RESERVADA';
        await mesaDoc.save();
      }
    }

    // Obtener nombre de mesa para el correo
    let mesaNombre = '';
    if (mesa) {
      const mesaDoc = await Mesa.findById(mesa).lean();
      mesaNombre = mesaDoc?.nombre || '';
    }

    if (correoCliente) {
      console.log('[reservas:create] sending confirmation email', { correoCliente, reservaId: reserva._id, estado });
      try {
        await sendReservationEmail(correoCliente, {
          nombreCliente: clienteNombre,
          mesaNombre,
          fechaHora: fechaHoraReserva,
          estado,
          confirmUrl: `${process.env.APP_URL || 'http://localhost:3000'}/reservas/confirm/${reserva._id}`,
        });
        reserva.correoConfirmacionEnviado = true;
        await reserva.save();
      } catch (errMail) {
        console.warn('[reservas:create] email not sent', errMail);
      }
    }

    res.status(201).json(reserva);
  } catch (error) {
    console.error('[reservas:create] error', error);
    res.status(500).json({ message: 'Error creating reserva' });
  }
};

// PUT /reservas/:id
const updateReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reserva.findById(id);
    if (!reserva) return res.status(404).json({ message: 'Reserva not found' });

    const fields = [
      'cliente',
      'clienteNombre',
      'correoCliente',
      'mesa',
      'fechaHoraReserva',
      'duracionMinutos',
      'estado',
      'correoConfirmacionEnviado',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) reserva[f] = req.body[f];
    });

    await reserva.save();

    // Si la reserva pasa a CONFIRMADA, marcamos mesa como RESERVADA (salvo que ya esté OCUPADA)
    if (reserva.estado === 'CONFIRMADA' && reserva.mesa) {
      const mesaDoc = await Mesa.findById(reserva.mesa);
      if (mesaDoc && mesaDoc.estado !== 'OCUPADA') {
        mesaDoc.estado = 'RESERVADA';
        await mesaDoc.save();
      }
    }

    res.json(reserva);
  } catch (error) {
    console.error('[reservas:update] error', error);
    res.status(500).json({ message: 'Error updating reserva' });
  }
};

// DELETE /reservas/:id
const deleteReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Reserva.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Reserva not found' });
    res.json({ message: 'Reserva deleted' });
  } catch (error) {
    console.error('[reservas:delete] error', error);
    res.status(500).json({ message: 'Error deleting reserva' });
  }
};

// GET /reservas/confirm/:id - confirma reserva desde el enlace del correo
const confirmReservaPublic = async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reserva.findById(id);
    if (!reserva) return res.status(404).send('Reserva no encontrada');

    reserva.estado = 'CONFIRMADA';
    await reserva.save();

    if (reserva.mesa) {
      const mesaDoc = await Mesa.findById(reserva.mesa);
      if (mesaDoc && mesaDoc.estado !== 'OCUPADA') {
        mesaDoc.estado = 'RESERVADA';
        await mesaDoc.save();
      }
    }

    res.send('<h2>Reserva confirmada</h2><p>Tu asistencia ha sido confirmada. ¡Te esperamos!</p>');
  } catch (error) {
    console.error('[reservas:confirm] error', error);
    res.status(500).send('Error al confirmar la reserva');
  }
};

module.exports = { getReservas, createReserva, updateReserva, deleteReserva, confirmReservaPublic };
