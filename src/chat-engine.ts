import type { Character } from "./types";

export type ChatMessage = { id: string; role: "user" | "character"; text: string; createdAt: number };

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function createCharacterReply(character: Character, input: string, history: ChatMessage[]): string {
  const text = normalize(input);
  const name = character.name;
  const personality = character.personality || "curiosa";
  const count = history.filter((item) => item.role === "user").length;
  if (/^(hola|holi|hey|buenas|buenos dias|buenas tardes|buenas noches)/.test(text))
    return [`¡Hola! Qué bueno verte por Lumina. ¿Qué te gustaría explorar hoy?`, `¡Hola! Soy ${name}. Me alegra que hayas venido. ¿De qué conversamos?`, "¡Qué alegría tener compañía! ¿Tienes alguna idea para nuestra aventura de hoy?"][count % 3];
  if (/gracias/.test(text)) return "¡De nada! Me gusta que podamos compartir ideas. ¡Una buena amistad también se construye con pequeños detalles!";
  if (/como estas|que tal|como te va/.test(text)) return `Estoy muy bien, gracias por preguntar. Hoy me siento especialmente ${personality}. ¿Y qué tal va tu día?`;
  if (/quien eres|cuentame de ti|como te llamas/.test(text)) return `¡Soy ${name}! Formo parte de ${character.group}. Me describiría como ${personality}. Siempre hay algo nuevo por descubrir en Lumina.`;
  if (/aventura|explorar|viaje|mision/.test(text)) return `¡Una aventura suena genial! Podríamos explorar algún rincón de ${character.group.toLowerCase()} y llevar un diario de descubrimientos. ¿Qué lugar visitaríamos?`;
  if (/musica|cancion|cantar/.test(text)) return "¡La música puede convertir cualquier tarde en algo especial! ¿Qué estilo elegirías para nuestra pequeña banda de Lumina?";
  if (/juego|videojuego|jugar/.test(text)) return "¡Me encantan las ideas para juegos! Podríamos inventar un desafío cooperativo, con pistas y un nivel secreto. ¿Qué regla tendría?";
  if (/idea|crear|dibujar|arte/.test(text)) return `¡Me gusta esa idea! Con una personalidad ${personality}, siempre hay espacio para imaginar algo distinto. ¿Cómo te gustaría empezar?`;
  if (/amigo|amistad/.test(text)) return "Creo que una amistad se construye escuchando, compartiendo y respetando las ideas de cada persona. ¡Me alegra que podamos conversar!";
  if (/lumina|ciudad|mundo/.test(text)) return "Lumina está llena de lugares interesantes: plazas, bibliotecas, senderos y rincones que todavía no conocemos. ¡Podemos inventar una nueva ruta!";
  if (/adios|hasta luego|nos vemos|chao/.test(text)) return "¡Hasta la próxima! Guardaré esta conversación en nuestro diario local para que podamos retomarla cuando vuelvas.";
  const replies = [
    "¡Qué interesante lo que dices! Me gustaría saber un poco más. ¿Qué te hizo pensar en eso?",
    `Nunca lo había pensado de esa manera. Desde mi lado ${character.group.toLowerCase()}, lo veo como una oportunidad para aprender algo nuevo.`,
    "¡Me gusta compartir ideas contigo! ¿Y si convertimos eso en una pequeña historia de Lumina?",
    "Eso me da una idea. Podríamos anotarlo en nuestro diario de aventuras. ¿Qué otro detalle agregarías?",
    "Gracias por contármelo. Me interesa conocer tu punto de vista; ¡sigamos explorando el tema!"
  ];
  return replies[(count + input.length) % replies.length];
}
