const nodemailer = require("nodemailer");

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
      <h2>Confirmacion de reserva</h2>
      <p>Hola ${nombreCliente || ''}, tu mesa <strong>${mesaNombre || ''}</strong> esta registrada para <strong>${new Date(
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

const sendPaymentEmail = async (to, { mesaNombre, monto, pagos, subtotal, itbis, pdfBuffer }) => {
  if (!canSend || !transporter) return;
  const subject = 'Pago recibido';
  const text = `Pago registrado para la mesa ${mesaNombre || ''}, monto total: $${monto}.
Subtotal: $${Number(subtotal || 0).toFixed(2)}
ITBIS (18%): $${Number(itbis || 0).toFixed(2)}
Pagos: ${JSON.stringify(pagos || [])}`;
  const html = `
    <div style="font-family:Arial,sans-serif;color:#0f172a;">
      <h2>Pago recibido</h2>
      <p>Mesa: <strong>${mesaNombre || ''}</strong></p>
      <p>Subtotal: <strong>$${Number(subtotal || 0).toFixed(2)}</strong></p>
      <p>ITBIS (18%): <strong>$${Number(itbis || 0).toFixed(2)}</strong></p>
      <p>Total: <strong>$${Number(monto || 0).toFixed(2)}</strong></p>
      <p>Pagos registrados:</p>
      <ul>
        ${(pagos || [])
          .map(
            (p) =>
              `<li>${p.metodo || 'N/A'} - $${Number(p.monto || 0).toFixed(2)}${
                p.referencia ? ` (${p.referencia})` : ''
              }</li>`
          )
          .join('')}
      </ul>
      <p>Se adjunta el PDF de la factura.</p>
    </div>
  `;
  console.log('[mailer] sending payment email', { to, mesa: mesaNombre, monto, withPdf: !!pdfBuffer });
  await transporter.sendMail({
    from: MAIL_FROM,
    to,
    subject,
    text,
    html,
    attachments: pdfBuffer
      ? [
          {
            filename: 'factura.pdf',
            content: pdfBuffer,
          },
        ]
      : undefined,
  });
};

module.exports = { sendReservationEmail, sendPaymentEmail };
