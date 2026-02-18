export const getVerificationTemplate = (code: string): string => {
   const year = new Date().getFullYear();

   return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <style>
        body { margin: 0; padding: 0; background-color: #ffffff; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
        .container { max-width: 500px; margin: 40px auto; padding: 20px; text-align: center; }
        .logo { font-size: 22px; font-weight: 700; color: #1a1a1a; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 40px; }
        .logo span { color: #e33345; }
        .content { color: #444444; line-height: 1.6; font-size: 16px; }
        h1 { font-size: 24px; color: #1a1a1a; margin-bottom: 24px; font-weight: 600; }
        .code-display {
          margin: 40px 0;
          font-size: 48px;
          font-weight: 700;
          color: #e33345;
          letter-spacing: 8px;
          border-top: 1px solid #eeeeee;
          border-bottom: 1px solid #eeeeee;
          padding: 20px 0;
        }
        .footer { margin-top: 50px; font-size: 12px; color: #999999; border-top: 1px solid #f4f4f4; padding-top: 20px; }
        .btn-help { color: #e33345; text-decoration: none; font-weight: 600; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="logo">CLEAN<span>PRO</span></div>
        <div class="content">
          <h1>Verifica tu cuenta</h1>
          <p>Hola, para continuar con tu registro en CleanPro, por favor ingresa el siguiente código de seguridad:</p>
          <div class="code-display">${code}</div>
          <p style="font-size: 14px; color: #888;">Este código expira en 15 minutos.</p>
        </div>
        <div class="footer">
          <p>¿No solicitaste este código? Puedes ignorar este mensaje.</p>
          <p>&copy; ${year} Clean Pro Detailing</p>
          <p><a href="https://cleanpro.com" class="btn-help">Visitar sitio web</a></p>
        </div>
      </div>
    </body>
    </html>`;
};
