export type Lang = "en" | "es";

export const LANGS: { code: Lang; label: string; speech: string }[] = [
  { code: "en", label: "English", speech: "en-US" },
  { code: "es", label: "Español", speech: "es-ES" },
];

export function defaultLang(): Lang {
  if (location.pathname.startsWith("/es")) return "es";
  return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
}

const en = {
  title: "Spacebar Game",
  tagline:
    "A first-words game for toddlers. Press any key or tap the screen to see the next animal, fruit or object and hear its name.",
  start: "Start",
  parentSettings: "Settings for parents",
  install: "Install app",
  share: "Share with a friend",
  linkCopied: "Link copied!",
  feedback: "Ideas or problems? Tell me",
  credits: "Pictures by OpenMoji (CC BY-SA 4.0)",
  holdForSettings: "Hold for 2 seconds to open parent settings",
  moreTitle: "More to learn and play",
  homeLabel: "More games from One Pan Family",
  pills: ["Free", "No ads", "English · Español"],
  more: {
    games: { name: "More games", desc: "Maths, colours, memory and 2-player games" },
    edu: { name: "Learn with Edu", desc: "Quiz videos for curious kids" },
  },

  menuTitle: "Parent settings",
  done: "Back to the game",
  leave: "Leave full screen",
  game: "Game",
  modeBrowse: "Pictures",
  modeBrowseHint: "Any key or tap shows the next picture.",
  modeQuiz: "Find it!",
  modeQuizHint: "Hear a word, tap the right picture.",
  language: "Language",
  categories: "Pictures to show",
  catAnimal: "Animals",
  catFruit: "Fruit and vegetables",
  catOther: "Other things",
  catMine: "My photos",
  options: "Options",
  shuffle: "Shuffle the order",
  sound: "Say the names out loud",
  showWord: "Show the written word",

  myPhotos: "My photos",
  photosHint:
    "Add photos of family, pets or favourite toys. They stay on this device and are never uploaded.",
  addPhoto: "Add a photo",
  photoName: "Name to say (for example: Grandma)",
  save: "Save",
  cancel: "Cancel",
  remove: "Remove",
  noPhotos: "No photos yet.",

  progress: "Progress",
  seenOf: (n: number, total: number) => `Pictures seen: ${n} of ${total}`,
  quizScore: (right: number, total: number) =>
    total ? `Find it!: ${right} right out of ${total}` : "Find it!: not played yet",
  practice: "Worth practising:",
  reset: "Reset progress",
  confirmReset: "Reset all progress on this device?",
};

export type Strings = typeof en;

const es: Strings = {
  title: "Juego de la barra espaciadora",
  tagline:
    "Un juego de primeras palabras para niños pequeños. Pulsa cualquier tecla o toca la pantalla para ver el siguiente animal, fruta u objeto y oír su nombre.",
  start: "Empezar",
  parentSettings: "Ajustes para padres",
  install: "Instalar la app",
  share: "Compartir con un amigo",
  linkCopied: "¡Enlace copiado!",
  feedback: "¿Ideas o problemas? Cuéntamelo",
  credits: "Dibujos de OpenMoji (CC BY-SA 4.0)",
  holdForSettings: "Mantén pulsado 2 segundos para abrir los ajustes",
  moreTitle: "Más para aprender y jugar",
  homeLabel: "Más juegos de One Pan Family",
  pills: ["Gratis", "Sin anuncios", "Español · English"],
  more: {
    games: { name: "Más juegos", desc: "Sumas, colores, memoria y juegos para dos" },
    edu: { name: "Learn with Edu", desc: "Vídeos de preguntas para niños curiosos" },
  },

  menuTitle: "Ajustes para padres",
  done: "Volver al juego",
  leave: "Salir de pantalla completa",
  game: "Juego",
  modeBrowse: "Dibujos",
  modeBrowseHint: "Cualquier tecla o toque muestra el siguiente dibujo.",
  modeQuiz: "¡Encuéntralo!",
  modeQuizHint: "Escucha una palabra y toca el dibujo correcto.",
  language: "Idioma",
  categories: "Dibujos que mostrar",
  catAnimal: "Animales",
  catFruit: "Frutas y verduras",
  catOther: "Otras cosas",
  catMine: "Mis fotos",
  options: "Opciones",
  shuffle: "Orden aleatorio",
  sound: "Decir los nombres en voz alta",
  showWord: "Mostrar la palabra escrita",

  myPhotos: "Mis fotos",
  photosHint:
    "Añade fotos de la familia, mascotas o juguetes favoritos. Se quedan en este dispositivo y nunca se suben.",
  addPhoto: "Añadir una foto",
  photoName: "Nombre que decir (por ejemplo: Abuela)",
  save: "Guardar",
  cancel: "Cancelar",
  remove: "Quitar",
  noPhotos: "Todavía no hay fotos.",

  progress: "Progreso",
  seenOf: (n, total) => `Dibujos vistos: ${n} de ${total}`,
  quizScore: (right, total) =>
    total ? `¡Encuéntralo!: ${right} aciertos de ${total}` : "¡Encuéntralo!: aún sin jugar",
  practice: "Para practicar:",
  reset: "Borrar el progreso",
  confirmReset: "¿Borrar todo el progreso en este dispositivo?",
};

export const UI: Record<Lang, Strings> = { en, es };
