import axios from 'axios';

export async function getRegionIp(ip: string): Promise<string> {
   try {
      const response = await axios.get(`http://ip-api.com/json/${ip}`);
      const { city, country } = response.data;
      if (city && country) return `${city}, ${country}`;
      if (country) return country;
      return 'Desconocido';
   } catch {
      return 'Unknown';
   };
};