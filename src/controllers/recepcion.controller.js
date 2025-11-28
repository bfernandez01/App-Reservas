const Reserva = require('../models/reserva.model');
const Mesa = require('../models/mesa.model');
const { sendReservaConfirmation } = require('../utils/mailer');

/**
 * Dashboard de recepcionista: muestra estadísticas del día
 */
const getDashboard = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const mañana = new Date(hoy);
    mañana.setDate(mañana.getDate() + 1);

    // Estadísticas de reservas del día
    const reservasHoy = await Reserva.countDocuments({
      fecha: { $gte: hoy, $lt: mañana }
    });

    const reservasConfirmadas = await Reserva.countDocuments({
      fecha: { $gte: hoy, $lt: mañana },
      estado: 'CONFIRMADA'
    });

    const reservasPendientes = await Reserva.countDocuments({
      fecha: { $gte: hoy, $lt: mañana },
      estado: 'PENDIENTE'
    });

    const clientesEsperando = await Reserva.countDocuments({
      fecha: { $gte: hoy, $lt: mañana },
      estado: 'EN_ESPERA'
    });

    const clientesSentados = await Reserva.countDocuments({
      fecha: { $gte: hoy, $lt: mañana },
      estado: 'SENTADO'
    });

    // Estadísticas de mesas
    const mesasDisponibles = await Mesa.countDocuments({ estado: 'DISPONIBLE' });
    const mesasOcupadas = await Mesa.countDocuments({ estado: 'OCUPADA' });
    const mesasReservadas = await Mesa.countDocuments({ estado: 'RESERVADA' });
    const mesasTotal = await Mesa.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        reservas: {
          total: reservasHoy,
          confirmadas: reservasConfirmadas,
          pendientes: reservasPendientes,
          esperando: clientesEsperando,
          sentados: clientesSentados
        },
        mesas: {
          disponibles: mesasDisponibles,
          ocupadas: mesasOcupadas,
          reservadas: mesasReservadas,
          total: mesasTotal
        }
      }
    });
  } catch (error) {
    console.error('Error al obtener dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener datos del dashboard',
      error: error.message
    });
  }
};

/**
 * Obtener todas las reservas con filtros opcionales
 */
const getReservasRecepcion = async (req, res) => {
  try {
    const { fecha, estado, mesa } = req.query;
    const filtros = {};

    if (fecha) {
      const fechaInicio = new Date(fecha);
      fechaInicio.setHours(0, 0, 0, 0);
      const fechaFin = new Date(fechaInicio);
      fechaFin.setDate(fechaFin.getDate() + 1);
      filtros.fecha = { $gte: fechaInicio, $lt: fechaFin };
    }

    if (estado) {
      filtros.estado = estado;
    }

    if (mesa) {
      filtros.mesa = mesa;
    }

    const reservas = await Reserva.find(filtros)
      .populate('usuario', 'nombre email')
      .populate('mesa', 'numero capacidad ubicacion')
      .sort({ fecha: 1, hora: 1 });

    res.status(200).json({
      success: true,
      data: reservas
    });
  } catch (error) {
    console.error('Error al obtener reservas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener reservas',
      error: error.message
    });
  }
};

/**
 * Crear una nueva reserva desde recepción
 */
const createReservaRecepcion = async (req, res) => {
  try {
    const {
      nombreCliente,
      emailCliente,
      telefono,
      fecha,
      hora,
      numeroPersonas,
      mesa,
      notasEspeciales
    } = req.body;

    // Validaciones básicas
    if (!nombreCliente || !fecha || !hora || !numeroPersonas) {
      return res.status(400).json({
        success: false,
        message: 'Faltan datos requeridos'
      });
    }

    // Verificar conflictos con otras reservas si se asigna mesa
    if (mesa) {
      const fechaReserva = new Date(fecha);
      fechaReserva.setHours(0, 0, 0, 0);
      const fechaFin = new Date(fechaReserva);
      fechaFin.setDate(fechaFin.getDate() + 1);

      const conflicto = await Reserva.findOne({
        mesa: mesa,
        fecha: { $gte: fechaReserva, $lt: fechaFin },
        hora: hora,
        estado: { $in: ['CONFIRMADA', 'SENTADO', 'RESERVADA'] }
      });

      if (conflicto) {
        return res.status(400).json({
          success: false,
          message: 'La mesa ya está reservada para esa fecha y hora'
        });
      }

      // Actualizar estado de la mesa
      await Mesa.findByIdAndUpdate(mesa, { estado: 'RESERVADA' });
    }

    // Crear la reserva
    const nuevaReserva = new Reserva({
      nombreCliente,
      emailCliente,
      telefono,
      fecha: new Date(fecha),
      hora,
      numeroPersonas: parseInt(numeroPersonas),
      mesa: mesa || null,
      estado: 'CONFIRMADA',
      notasEspeciales: notasEspeciales || ''
    });

    await nuevaReserva.save();

    // Enviar correo de confirmación si hay email
    if (emailCliente) {
      try {
        await sendReservaConfirmation({
          email: emailCliente,
          nombre: nombreCliente,
          fecha: new Date(fecha),
          hora,
          numeroPersonas: parseInt(numeroPersonas)
        });
      } catch (emailError) {
        console.error('Error al enviar email:', emailError);
        // No fallar la reserva si el email falla
      }
    }

    const reservaPopulada = await Reserva.findById(nuevaReserva._id)
      .populate('mesa', 'numero capacidad ubicacion');

    res.status(201).json({
      success: true,
      message: 'Reserva creada exitosamente',
      data: reservaPopulada
    });
  } catch (error) {
    console.error('Error al crear reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear reserva',
      error: error.message
    });
  }
};

/**
 * Confirmar una reserva pendiente
 */
const confirmarReserva = async (req, res) => {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findById(id);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    reserva.estado = 'CONFIRMADA';
    await reserva.save();

    res.status(200).json({
      success: true,
      message: 'Reserva confirmada',
      data: reserva
    });
  } catch (error) {
    console.error('Error al confirmar reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error al confirmar reserva',
      error: error.message
    });
  }
};

/**
 * Cancelar una reserva
 */
const cancelarReserva = async (req, res) => {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findById(id);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    // Si la reserva tenía una mesa asignada, liberarla
    if (reserva.mesa) {
      await Mesa.findByIdAndUpdate(reserva.mesa, { estado: 'DISPONIBLE' });
    }

    reserva.estado = 'CANCELADA';
    await reserva.save();

    res.status(200).json({
      success: true,
      message: 'Reserva cancelada',
      data: reserva
    });
  } catch (error) {
    console.error('Error al cancelar reserva:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cancelar reserva',
      error: error.message
    });
  }
};

/**
 * Obtener todas las mesas con filtros opcionales
 */
const getMesasRecepcion = async (req, res) => {
  try {
    const { estado, capacidadMin } = req.query;
    const filtros = {};

    if (estado) {
      filtros.estado = estado;
    }

    if (capacidadMin) {
      filtros.capacidad = { $gte: parseInt(capacidadMin) };
    }

    const mesas = await Mesa.find(filtros).sort({ numero: 1 });

    res.status(200).json({
      success: true,
      data: mesas
    });
  } catch (error) {
    console.error('Error al obtener mesas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener mesas',
      error: error.message
    });
  }
};

/**
 * Cambiar el estado de una mesa
 */
const cambiarEstadoMesa = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosValidos = ['DISPONIBLE', 'OCUPADA', 'RESERVADA', 'MANTENIMIENTO'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: 'Estado inválido'
      });
    }

    const mesa = await Mesa.findByIdAndUpdate(
      id,
      { estado },
      { new: true }
    );

    if (!mesa) {
      return res.status(404).json({
        success: false,
        message: 'Mesa no encontrada'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Estado de mesa actualizado',
      data: mesa
    });
  } catch (error) {
    console.error('Error al cambiar estado de mesa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar estado de mesa',
      error: error.message
    });
  }
};

/**
 * Asignar una mesa a una reserva
 */
const asignarMesa = async (req, res) => {
  try {
    const { id } = req.params; // ID de la mesa
    const { reservaId } = req.body;

    const mesa = await Mesa.findById(id);
    if (!mesa) {
      return res.status(404).json({
        success: false,
        message: 'Mesa no encontrada'
      });
    }

    if (mesa.estado === 'OCUPADA') {
      return res.status(400).json({
        success: false,
        message: 'La mesa ya está ocupada'
      });
    }

    const reserva = await Reserva.findById(reservaId);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    // Si la reserva tenía otra mesa, liberarla
    if (reserva.mesa && reserva.mesa.toString() !== id) {
      await Mesa.findByIdAndUpdate(reserva.mesa, { estado: 'DISPONIBLE' });
    }

    // Asignar la nueva mesa
    reserva.mesa = id;
    reserva.estado = 'SENTADO';
    reserva.horaSentado = new Date();
    await reserva.save();

    mesa.estado = 'OCUPADA';
    await mesa.save();

    const reservaPopulada = await Reserva.findById(reservaId)
      .populate('mesa', 'numero capacidad ubicacion');

    res.status(200).json({
      success: true,
      message: 'Mesa asignada exitosamente',
      data: {
        mesa,
        reserva: reservaPopulada
      }
    });
  } catch (error) {
    console.error('Error al asignar mesa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al asignar mesa',
      error: error.message
    });
  }
};

/**
 * Liberar una mesa
 */
const liberarMesa = async (req, res) => {
  try {
    const { id } = req.params;

    const mesa = await Mesa.findById(id);
    if (!mesa) {
      return res.status(404).json({
        success: false,
        message: 'Mesa no encontrada'
      });
    }

    // Marcar como completada cualquier reserva activa en esta mesa
    await Reserva.updateMany(
      {
        mesa: id,
        estado: { $in: ['SENTADO', 'EN_ESPERA'] }
      },
      {
        estado: 'COMPLETADA',
        horaCompletada: new Date()
      }
    );

    mesa.estado = 'DISPONIBLE';
    await mesa.save();

    res.status(200).json({
      success: true,
      message: 'Mesa liberada exitosamente',
      data: mesa
    });
  } catch (error) {
    console.error('Error al liberar mesa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al liberar mesa',
      error: error.message
    });
  }
};

/**
 * Obtener la lista de espera del día
 */
const getWaitlist = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const mañana = new Date(hoy);
    mañana.setDate(mañana.getDate() + 1);

    const listaEspera = await Reserva.find({
      fecha: { $gte: hoy, $lt: mañana },
      estado: { $in: ['CONFIRMADA', 'EN_ESPERA', 'SENTADO'] }
    })
      .populate('mesa', 'numero capacidad ubicacion')
      .sort({ horaLlegada: 1, hora: 1 });

    res.status(200).json({
      success: true,
      data: listaEspera
    });
  } catch (error) {
    console.error('Error al obtener lista de espera:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener lista de espera',
      error: error.message
    });
  }
};

/**
 * Agregar cliente sin reserva a la lista de espera (walk-in)
 */
const addToWaitlist = async (req, res) => {
  try {
    const { nombreCliente, telefono, numeroPersonas, notasEspeciales } = req.body;

    if (!nombreCliente || !numeroPersonas) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y número de personas son requeridos'
      });
    }

    const nuevaReserva = new Reserva({
      nombreCliente,
      telefono: telefono || '',
      fecha: new Date(),
      hora: new Date().toTimeString().slice(0, 5),
      numeroPersonas: parseInt(numeroPersonas),
      estado: 'EN_ESPERA',
      clienteLlego: true,
      horaLlegada: new Date(),
      notasEspeciales: notasEspeciales || ''
    });

    await nuevaReserva.save();

    res.status(201).json({
      success: true,
      message: 'Cliente agregado a la lista de espera',
      data: nuevaReserva
    });
  } catch (error) {
    console.error('Error al agregar a lista de espera:', error);
    res.status(500).json({
      success: false,
      message: 'Error al agregar a lista de espera',
      error: error.message
    });
  }
};

/**
 * Marcar que un cliente con reserva ha llegado
 */
const llamarCliente = async (req, res) => {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findById(id);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    reserva.clienteLlego = true;
    reserva.horaLlegada = new Date();
    reserva.estado = 'EN_ESPERA';
    await reserva.save();

    res.status(200).json({
      success: true,
      message: 'Cliente marcado como presente',
      data: reserva
    });
  } catch (error) {
    console.error('Error al llamar cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al llamar cliente',
      error: error.message
    });
  }
};

/**
 * Sentar a un cliente (asignarle mesa)
 */
const atenderCliente = async (req, res) => {
  try {
    const { id } = req.params; // ID de la reserva
    const { mesaId } = req.body;

    const reserva = await Reserva.findById(id);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    const mesa = await Mesa.findById(mesaId);
    if (!mesa) {
      return res.status(404).json({
        success: false,
        message: 'Mesa no encontrada'
      });
    }

    if (mesa.estado === 'OCUPADA') {
      return res.status(400).json({
        success: false,
        message: 'La mesa ya está ocupada'
      });
    }

    // Si la reserva tenía otra mesa, liberarla
    if (reserva.mesa && reserva.mesa.toString() !== mesaId) {
      await Mesa.findByIdAndUpdate(reserva.mesa, { estado: 'DISPONIBLE' });
    }

    reserva.mesa = mesaId;
    reserva.estado = 'SENTADO';
    reserva.horaSentado = new Date();
    await reserva.save();

    mesa.estado = 'OCUPADA';
    await mesa.save();

    const reservaPopulada = await Reserva.findById(id)
      .populate('mesa', 'numero capacidad ubicacion');

    res.status(200).json({
      success: true,
      message: 'Cliente sentado exitosamente',
      data: reservaPopulada
    });
  } catch (error) {
    console.error('Error al atender cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al atender cliente',
      error: error.message
    });
  }
};

/**
 * Cancelar/remover de la lista de espera
 */
const cancelarWaitlist = async (req, res) => {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findById(id);
    if (!reserva) {
      return res.status(404).json({
        success: false,
        message: 'Reserva no encontrada'
      });
    }

    // Si tenía mesa asignada, liberarla
    if (reserva.mesa) {
      await Mesa.findByIdAndUpdate(reserva.mesa, { estado: 'DISPONIBLE' });
    }

    reserva.estado = 'CANCELADA';
    await reserva.save();

    res.status(200).json({
      success: true,
      message: 'Entrada de lista de espera cancelada',
      data: reserva
    });
  } catch (error) {
    console.error('Error al cancelar de lista de espera:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cancelar de lista de espera',
      error: error.message
    });
  }
};

module.exports = {
  getDashboard,
  getReservasRecepcion,
  createReservaRecepcion,
  confirmarReserva,
  cancelarReserva,
  getMesasRecepcion,
  cambiarEstadoMesa,
  asignarMesa,
  liberarMesa,
  getWaitlist,
  addToWaitlist,
  llamarCliente,
  atenderCliente,
  cancelarWaitlist
};
