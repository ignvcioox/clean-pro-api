import { registerAs } from '@nestjs/config';

// Configuración para la autenticación OAuth con Google
export default registerAs("googleOAuth", () => ({
   clientID    : process.env.GOOGLE_CLIENT_ID,
   clientSecret: process.env.GOOGLE_CLIENT_SECRET,
   callbackURL : process.env.GOOGLE_CALLBACK_URL,
}));