const nodemailer = require('nodemailer');

const {
  MAIL_HOST,
  MAIL_PORT,
  MAIL_USER,
  MAIL_PASS,
  MAIL_FROM,
} = process.env;

const canSend = MAIL_HOST && MAIL_PORT && MAIL_USER && MAIL_PASS && MAIL_FROM;

let transporter;
if (canSend) {
  transporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: Number(MAIL_PORT),
    secure: Number(MAIL_PORT) === 465,
    auth: { user: MAIL_USER, pass: MAIL_PASS },
  });
}

const sendReservationEmail = async (to, { nombreCliente, mesaNombre, fechaHora, estado, confirmUrl }) => {
  if (!canSend || !transporter) {
    console.warn('[mailer] SMTP vars missing, skipping email');
    return;
  }

  const subject = 'Confirmacion de reserva';
  const text = `Hola ${nombreCliente || ''}, tu mesa (${mesaNombre || ''}) esta registrada para ${new Date(
    fechaHora
  ).toLocaleString()}. Estado: ${estado}.`;

  const html = `
    <div style="font-family:Arial,sans-serif;color:#0f172a;">
      <h2>Confirmación de reserva</h2>
      <p>Hola ${nombreCliente || ''}, tu mesa <strong>${mesaNombre || ''}</strong> está registrada para <strong>${new Date(
        fechaHora
      ).toLocaleString()}</strong>. Estado: <strong>${estado}</strong>.</p>
      ${confirmUrl ? `<p>Por favor confirma tu asistencia:</p><p><a href="${confirmUrl}" style="padding:10px 14px;background:#0ea5e9;color:white;text-decoration:none;border-radius:8px;">Confirmar reserva</a></p>` : ''}
    </div>
  `;

  console.log('[mailer] sending reservation email', { to, mesa: mesaNombre, fechaHora, estado, confirmUrl });
  await transporter.sendMail({
    from: MAIL_FROM,
    to,
    subject,
    text,
    html,
  });
  console.log('[mailer] sent to', to);
};

const sendPaymentEmail = async (to, { mesaNombre, monto, pagos }) => {
  if (!canSend || !transporter) return;
  const subject = 'Pago recibido';
  const text = `Pago registrado para la mesa ${mesaNombre || ''}, monto: $${monto}.
Pagos: ${JSON.stringify(pagos || [])}`;
  console.log('[mailer] sending payment email', { to, mesa: mesaNombre, monto });
  await transporter.sendMail({ from: MAIL_FROM, to, subject, text });
};

module.exports = { sendReservationEmail, sendPaymentEmail };
