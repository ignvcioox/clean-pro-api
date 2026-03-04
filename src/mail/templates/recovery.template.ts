export const getRecoveryTemplate = (email: string, code: string): string => {
  const year = new Date().getFullYear();
  // URL de tu frontend con los parámetros
  const resetUrl = `http://localhost:3001/auth/recovery-password?code=${code}&email=${email}`;

  return `
    <div style="font-family: Arial, sans-serif; text-align: center;">
      <h1>Restablecer Contraseña</h1>
      <p>Haz clic en el siguiente botón para cambiar tu contraseña:</p>
      <a href="${resetUrl}" style="background-color: #e33345; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">
        Restablecer Contraseña
      </a>
      <p>Si no solicitaste este cambio, ignora este correo.</p>
      <p>&copy; ${year} Clean Pro Detailing</p>
    </div>
   `;
};
