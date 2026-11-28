/**
 * Biblioteca base de ejercicios. Se copia a cada gimnasio nuevo; el administrador
 * puede editarla desde el panel y cada socio puede sumar ejercicios propios.
 */
import type { Equipment, MuscleId } from "./muscles";

export interface ExerciseSeed {
  slug: string;
  name: string;
  primary: MuscleId;
  secondary: MuscleId[];
  equipment: Equipment;
  difficulty: 1 | 2 | 3;
  mechanics: "compound" | "isolation";
  pattern: string;
  instructions: string[];
  tips?: string;
}

const e = (
  slug: string,
  name: string,
  primary: MuscleId,
  secondary: MuscleId[],
  equipment: Equipment,
  difficulty: 1 | 2 | 3,
  mechanics: "compound" | "isolation",
  pattern: string,
  instructions: string[],
  tips?: string,
): ExerciseSeed => ({ slug, name, primary, secondary, equipment, difficulty, mechanics, pattern, instructions, tips });

export const EXERCISES: ExerciseSeed[] = [
  // Pecho
  e("press-banca-barra", "Press de banca con barra", "chest", ["triceps", "front_delts"], "barra", 2, "compound", "bench", [
    "Acostate en el banco con los ojos debajo de la barra y los pies firmes en el piso.",
    "Tomá la barra un poco más abierta que el ancho de hombros y bajala controlada hasta el pecho.",
    "Empujá hacia arriba hasta extender los brazos, sin despegar la cola del banco.",
  ], "Mantené las escápulas juntas y hacia abajo durante todo el movimiento."),
  e("press-inclinado-mancuernas", "Press inclinado con mancuernas", "chest", ["front_delts", "triceps"], "mancuernas", 2, "compound", "incline", [
    "Regulá el banco a 30–45° y sentate con una mancuerna en cada mano a la altura del pecho.",
    "Empujá las mancuernas hacia arriba juntándolas levemente arriba.",
    "Bajá despacio hasta sentir el estiramiento del pecho.",
  ]),
  e("press-banca-mancuernas", "Press de banca con mancuernas", "chest", ["triceps", "front_delts"], "mancuernas", 1, "compound", "bench", [
    "Acostate en el banco plano con las mancuernas a los costados del pecho.",
    "Empujá hacia arriba hasta extender los brazos.",
    "Bajá controlando el peso, con los codos a unos 45° del torso.",
  ]),
  e("aperturas-mancuernas", "Aperturas con mancuernas", "chest", ["front_delts"], "mancuernas", 1, "isolation", "fly", [
    "Acostate con las mancuernas arriba del pecho y los codos levemente flexionados.",
    "Abrí los brazos en arco hasta sentir el estiramiento.",
    "Volvé a juntar las mancuernas apretando el pecho.",
  ]),
  e("cruce-poleas", "Cruce de poleas", "chest", ["front_delts"], "polea", 2, "isolation", "crossover", [
    "Parate en el centro con un agarre en cada mano y un pie adelantado.",
    "Llevá las manos hacia adelante y abajo hasta cruzarlas frente al cuerpo.",
    "Volvé despacio a la posición inicial, sin perder la tensión.",
  ]),
  e("pec-deck", "Contractora (pec deck)", "chest", [], "maquina", 1, "isolation", "crossover", [
    "Sentate con la espalda apoyada y los antebrazos en los apoyos.",
    "Juntá los brazos al frente apretando el pecho.",
    "Volvé controlado hasta sentir el estiramiento.",
  ]),
  e("flexiones", "Flexiones de brazos", "chest", ["triceps", "front_delts", "abs"], "peso_corporal", 1, "compound", "pushup", [
    "Apoyá las manos un poco más abiertas que los hombros y el cuerpo en línea recta.",
    "Bajá el pecho hasta casi tocar el piso.",
    "Empujá hasta extender los brazos sin hundir la cadera.",
  ], "Si cuesta, apoyá las rodillas o las manos en un banco."),
  e("fondos-paralelas", "Fondos en paralelas", "triceps", ["chest", "front_delts"], "peso_corporal", 2, "compound", "dip", [
    "Sostenete en las paralelas con los brazos extendidos.",
    "Bajá flexionando los codos, con el torso levemente inclinado hacia adelante.",
    "Empujá hasta volver a extender los brazos.",
  ]),
  // Espalda
  e("dominadas", "Dominadas", "lats", ["biceps", "upper_back", "forearms"], "peso_corporal", 3, "compound", "pullup", [
    "Colgate de la barra con agarre prono, un poco más abierto que los hombros.",
    "Tirá con la espalda hasta que el mentón pase la barra.",
    "Bajá controlado hasta extender los brazos.",
  ], "Si todavía no salen, usá una banda elástica de asistencia."),
  e("jalon-pecho", "Jalón al pecho", "lats", ["biceps", "upper_back"], "polea", 1, "compound", "pulldown", [
    "Sentate con los muslos trabados y tomá la barra con agarre abierto.",
    "Llevá la barra al pecho sacando el pecho hacia afuera.",
    "Subí controlado hasta estirar los brazos.",
  ]),
  e("remo-barra", "Remo con barra", "upper_back", ["lats", "biceps", "rear_delts", "lower_back"], "barra", 2, "compound", "row", [
    "Con la barra en las manos, inclinate desde la cadera con la espalda recta.",
    "Llevá la barra hacia el ombligo juntando las escápulas.",
    "Bajá despacio sin redondear la espalda.",
  ]),
  e("remo-mancuerna", "Remo con mancuerna a una mano", "lats", ["upper_back", "biceps", "rear_delts"], "mancuernas", 1, "compound", "row", [
    "Apoyá una rodilla y una mano en el banco, con la espalda paralela al piso.",
    "Llevá la mancuerna hacia la cadera con el codo pegado al cuerpo.",
    "Bajá hasta estirar el brazo.",
  ]),
  e("remo-sentado-polea", "Remo sentado en polea", "upper_back", ["lats", "biceps", "rear_delts"], "polea", 1, "compound", "row_seated", [
    "Sentate con las rodillas levemente flexionadas y el torso erguido.",
    "Llevá el agarre hacia el abdomen juntando las escápulas.",
    "Volvé controlado sin inclinarte hacia adelante.",
  ]),
  e("remo-maquina", "Remo en máquina", "upper_back", ["lats", "biceps"], "maquina", 1, "compound", "row_seated", [
    "Apoyá el pecho en el respaldo y tomá los agarres.",
    "Tirá hacia atrás juntando las escápulas.",
    "Volvé despacio hasta estirar los brazos.",
  ]),
  e("pullover-polea", "Pull-over en polea", "lats", ["triceps"], "polea", 2, "isolation", "pulldown", [
    "Parate frente a la polea alta con los brazos estirados.",
    "Llevá la barra hasta los muslos sin flexionar los codos.",
    "Subí controlado sintiendo el estiramiento de los dorsales.",
  ]),
  e("peso-muerto", "Peso muerto", "lower_back", ["glutes", "hamstrings", "traps", "forearms", "quads"], "barra", 3, "compound", "deadlift", [
    "Pies al ancho de cadera, barra sobre la mitad del pie.",
    "Tomá la barra con la espalda neutra, empujá el piso y extendé cadera y rodillas a la vez.",
    "Bajá la barra pegada a las piernas, llevando la cadera atrás.",
  ], "Es un ejercicio técnico: aprendelo con poco peso y supervisión."),
  e("hiperextensiones", "Hiperextensiones lumbares", "lower_back", ["glutes", "hamstrings"], "peso_corporal", 1, "isolation", "rdl", [
    "Ubicate en el banco romano con la cadera apoyada.",
    "Bajá el torso con la espalda recta.",
    "Subí hasta alinear el cuerpo, sin hiperextender.",
  ]),
  e("encogimientos", "Encogimientos con mancuernas", "traps", ["forearms"], "mancuernas", 1, "isolation", "shrug", [
    "Parate con una mancuerna en cada mano y los brazos estirados.",
    "Subí los hombros hacia las orejas.",
    "Bajá despacio sin girar los hombros.",
  ]),
  // Hombros
  e("press-militar", "Press militar con barra", "front_delts", ["side_delts", "triceps", "traps"], "barra", 2, "compound", "ohp", [
    "De pie, con la barra apoyada sobre la parte alta del pecho.",
    "Empujá la barra hacia arriba pasando cerca de la cara.",
    "Bajá controlado hasta la clavícula, con el abdomen firme.",
  ]),
  e("press-hombros-mancuernas", "Press de hombros con mancuernas", "front_delts", ["side_delts", "triceps"], "mancuernas", 1, "compound", "ohp", [
    "Sentate con la espalda apoyada y las mancuernas a la altura de los hombros.",
    "Empujá hacia arriba hasta casi juntarlas.",
    "Bajá hasta que los codos queden a la altura de los hombros.",
  ]),
  e("press-arnold", "Press Arnold", "front_delts", ["side_delts", "triceps"], "mancuernas", 2, "compound", "ohp", [
    "Empezá con las mancuernas al frente y las palmas mirando hacia vos.",
    "Mientras empujás hacia arriba, girá las palmas hacia adelante.",
    "Volvé girando hasta la posición inicial.",
  ]),
  e("press-hombros-maquina", "Press de hombros en máquina", "front_delts", ["side_delts", "triceps"], "maquina", 1, "compound", "ohp", [
    "Regulá el asiento para que los agarres queden a la altura de los hombros.",
    "Empujá hacia arriba sin bloquear los codos.",
    "Bajá controlado.",
  ]),
  e("elevaciones-laterales", "Elevaciones laterales", "side_delts", ["traps"], "mancuernas", 1, "isolation", "lateral", [
    "De pie, con una mancuerna en cada mano a los costados.",
    "Subí los brazos hacia los lados hasta la altura de los hombros.",
    "Bajá despacio sin balancear el cuerpo.",
  ]),
  e("pajaros", "Pájaros (vuelos posteriores)", "rear_delts", ["upper_back"], "mancuernas", 1, "isolation", "rearfly", [
    "Inclinate desde la cadera con la espalda recta y las mancuernas colgando.",
    "Abrí los brazos hacia los lados con los codos levemente flexionados.",
    "Bajá controlado.",
  ]),
  e("face-pull", "Face pull", "rear_delts", ["upper_back", "traps"], "polea", 1, "isolation", "facepull", [
    "Con la soga en la polea alta, tomala con las palmas hacia abajo.",
    "Tirá hacia la cara abriendo los codos.",
    "Volvé despacio.",
  ]),
  // Brazos
  e("curl-barra", "Curl de bíceps con barra", "biceps", ["forearms"], "barra", 1, "isolation", "curl", [
    "De pie, con la barra tomada con las palmas hacia arriba.",
    "Flexioná los codos llevando la barra hacia los hombros.",
    "Bajá despacio sin balancear el torso.",
  ]),
  e("curl-alternado", "Curl alternado con mancuernas", "biceps", ["forearms"], "mancuernas", 1, "isolation", "curl", [
    "De pie, con una mancuerna en cada mano.",
    "Flexioná un brazo girando la palma hacia arriba.",
    "Bajá y repetí con el otro brazo.",
  ]),
  e("curl-martillo", "Curl martillo", "biceps", ["forearms"], "mancuernas", 1, "isolation", "curl", [
    "Tomá las mancuernas con las palmas enfrentadas.",
    "Flexioná los codos sin girar las muñecas.",
    "Bajá controlado.",
  ]),
  e("curl-polea", "Curl de bíceps en polea", "biceps", ["forearms"], "polea", 1, "isolation", "curl", [
    "Parate frente a la polea baja con la barra recta.",
    "Flexioná los codos manteniéndolos pegados al cuerpo.",
    "Bajá despacio sin perder la tensión.",
  ]),
  e("extension-triceps-polea", "Extensión de tríceps en polea", "triceps", [], "polea", 1, "isolation", "pushdown", [
    "Parate frente a la polea alta con los codos pegados al cuerpo.",
    "Empujá hacia abajo hasta extender los brazos.",
    "Subí controlado hasta 90°.",
  ]),
  e("press-frances", "Press francés", "triceps", [], "barra", 2, "isolation", "lying_ext", [
    "Acostado, con la barra arriba de la frente y los brazos estirados.",
    "Flexioná los codos bajando la barra hacia la frente.",
    "Extendé los brazos sin abrir los codos.",
  ]),
  e("extension-triceps-cabeza", "Extensión de tríceps sobre la cabeza", "triceps", [], "mancuernas", 1, "isolation", "overhead_ext", [
    "Sentado, con una mancuerna tomada con las dos manos arriba de la cabeza.",
    "Bajá la mancuerna detrás de la cabeza flexionando los codos.",
    "Extendé los brazos hasta arriba.",
  ]),
  e("fondos-banco", "Fondos en banco", "triceps", ["chest", "front_delts"], "peso_corporal", 1, "compound", "dip", [
    "Apoyá las manos en el borde del banco y estirá las piernas.",
    "Bajá flexionando los codos hasta 90°.",
    "Empujá hasta extender los brazos.",
  ]),
  // Piernas
  e("sentadilla", "Sentadilla con barra", "quads", ["glutes", "adductors", "lower_back", "hamstrings"], "barra", 3, "compound", "squat", [
    "Barra sobre los trapecios, pies al ancho de hombros.",
    "Bajá llevando la cadera atrás y abajo, con el pecho arriba.",
    "Subí empujando el piso con todo el pie.",
  ], "Bajá hasta donde puedas mantener la espalda neutra."),
  e("sentadilla-goblet", "Sentadilla goblet", "quads", ["glutes", "abs"], "kettlebell", 1, "compound", "squat", [
    "Sostené una kettlebell o mancuerna frente al pecho.",
    "Bajá en sentadilla con los codos entre las rodillas.",
    "Subí con el torso erguido.",
  ]),
  e("sentadilla-smith", "Sentadilla en máquina Smith", "quads", ["glutes", "adductors"], "smith", 1, "compound", "squat", [
    "Ubicá la barra sobre los trapecios con los pies un poco adelante.",
    "Bajá controlado hasta 90° o un poco más.",
    "Subí empujando con los talones.",
  ]),
  e("prensa", "Prensa 45°", "quads", ["glutes", "adductors"], "maquina", 1, "compound", "legpress", [
    "Sentate con la espalda apoyada y los pies al ancho de cadera en la plataforma.",
    "Bajá la plataforma flexionando las rodillas sin despegar la cola.",
    "Empujá sin bloquear las rodillas.",
  ]),
  e("zancadas", "Zancadas con mancuernas", "quads", ["glutes", "hamstrings", "adductors"], "mancuernas", 2, "compound", "lunge", [
    "De pie con una mancuerna en cada mano.",
    "Dá un paso largo adelante y bajá hasta que las rodillas formen 90°.",
    "Empujá con la pierna de adelante para volver.",
  ]),
  e("sentadilla-bulgara", "Sentadilla búlgara", "quads", ["glutes", "adductors"], "mancuernas", 2, "compound", "lunge", [
    "Apoyá el empeine de atrás en un banco.",
    "Bajá con la pierna de adelante hasta casi tocar el piso con la rodilla de atrás.",
    "Subí empujando con el talón de adelante.",
  ]),
  e("step-up", "Subida al banco (step-up)", "quads", ["glutes"], "mancuernas", 1, "compound", "lunge", [
    "Parate frente a un banco o cajón firme.",
    "Subí apoyando todo el pie y extendé la pierna.",
    "Bajá controlado y alterná.",
  ]),
  e("sillon-cuadriceps", "Sillón de cuádriceps", "quads", [], "maquina", 1, "isolation", "legext", [
    "Sentate con el rodillo apoyado arriba de los tobillos.",
    "Extendé las piernas hasta arriba.",
    "Bajá despacio.",
  ]),
  e("camilla-isquios", "Camilla de isquiotibiales", "hamstrings", ["calves"], "maquina", 1, "isolation", "legcurl", [
    "Acostate boca abajo con el rodillo apoyado arriba de los talones.",
    "Flexioná las rodillas llevando los talones hacia la cola.",
    "Bajá controlado.",
  ]),
  e("peso-muerto-rumano", "Peso muerto rumano", "hamstrings", ["glutes", "lower_back"], "barra", 2, "compound", "rdl", [
    "De pie con la barra, rodillas levemente flexionadas.",
    "Llevá la cadera atrás bajando la barra pegada a las piernas.",
    "Subí apretando los glúteos.",
  ]),
  e("good-morning", "Good morning", "hamstrings", ["lower_back", "glutes"], "barra", 3, "compound", "rdl", [
    "Barra sobre los trapecios, rodillas levemente flexionadas.",
    "Inclinate desde la cadera con la espalda recta.",
    "Subí extendiendo la cadera.",
  ]),
  e("hip-thrust", "Hip thrust con barra", "glutes", ["hamstrings"], "barra", 2, "compound", "hipthrust", [
    "Apoyá la espalda alta en un banco con la barra sobre la cadera.",
    "Empujá la cadera hacia arriba hasta alinear rodillas, cadera y hombros.",
    "Bajá controlado.",
  ]),
  e("puente-gluteos", "Puente de glúteos", "glutes", ["hamstrings"], "peso_corporal", 1, "isolation", "hipthrust", [
    "Acostado boca arriba con las rodillas flexionadas.",
    "Subí la cadera apretando los glúteos.",
    "Bajá despacio.",
  ]),
  e("abduccion-cadera", "Abducción de cadera en máquina", "glutes", [], "maquina", 1, "isolation", "legpress", [
    "Sentate con las piernas apoyadas en las almohadillas.",
    "Abrí las piernas hacia afuera.",
    "Volvé controlado.",
  ]),
  e("aduccion-cadera", "Aducción de cadera en máquina", "adductors", [], "maquina", 1, "isolation", "legpress", [
    "Sentate con las piernas abiertas y las almohadillas por dentro.",
    "Juntá las piernas.",
    "Volvé despacio.",
  ]),
  e("gemelos-pie", "Gemelos de pie", "calves", [], "maquina", 1, "isolation", "calf", [
    "Apoyá la punta de los pies en el escalón con los talones afuera.",
    "Subí en puntas de pie lo más alto posible.",
    "Bajá hasta estirar los gemelos.",
  ]),
  e("gemelos-sentado", "Gemelos sentado", "calves", [], "maquina", 1, "isolation", "calf", [
    "Sentate con las rodillas debajo del apoyo y las puntas en el escalón.",
    "Subí los talones.",
    "Bajá controlado.",
  ]),
  // Abdomen
  e("plancha", "Plancha", "abs", ["obliques", "lower_back"], "peso_corporal", 1, "isolation", "plank", [
    "Apoyá antebrazos y puntas de pie con el cuerpo en línea recta.",
    "Mantené el abdomen y los glúteos firmes.",
    "Respirá sin hundir la cadera.",
  ], "Se mide en segundos: anotá el tiempo como repeticiones."),
  e("crunch", "Crunch abdominal", "abs", [], "peso_corporal", 1, "isolation", "crunch", [
    "Acostado con las rodillas flexionadas y las manos detrás de la cabeza.",
    "Despegá los hombros del piso contrayendo el abdomen.",
    "Bajá despacio sin tirar del cuello.",
  ]),
  e("elevacion-piernas", "Elevación de piernas colgado", "abs", ["obliques"], "peso_corporal", 3, "isolation", "hanging_raise", [
    "Colgate de la barra con los brazos estirados.",
    "Subí las piernas hasta la altura de la cadera o más.",
    "Bajá sin balancearte.",
  ]),
  e("russian-twist", "Russian twist", "obliques", ["abs"], "peso_corporal", 1, "isolation", "twist", [
    "Sentado con el torso inclinado hacia atrás y los pies apoyados o en el aire.",
    "Girá el torso de un lado al otro.",
    "Mantené el abdomen firme.",
  ]),
  e("crunch-polea", "Crunch en polea", "abs", ["obliques"], "polea", 2, "isolation", "crunch", [
    "De rodillas frente a la polea alta, con la soga a los costados de la cabeza.",
    "Flexioná el tronco llevando los codos hacia las rodillas.",
    "Volvé controlado.",
  ]),
  // Acondicionamiento
  e("kettlebell-swing", "Kettlebell swing", "glutes", ["hamstrings", "lower_back", "front_delts"], "kettlebell", 2, "compound", "swing", [
    "Con la kettlebell entre las piernas, llevá la cadera atrás.",
    "Extendé la cadera con fuerza para balancearla hasta la altura del pecho.",
    "Dejala bajar y repetí el movimiento.",
  ]),
  e("paseo-granjero", "Paseo del granjero", "forearms", ["traps", "abs", "glutes"], "mancuernas", 1, "compound", "farmer", [
    "Tomá una mancuerna pesada en cada mano.",
    "Caminá con pasos cortos y el torso erguido.",
    "Mantené los hombros abajo.",
  ], "Anotá los metros o segundos como repeticiones."),
  e("burpees", "Burpees", "quads", ["chest", "triceps", "abs", "glutes"], "peso_corporal", 2, "compound", "burpee", [
    "Desde parado, apoyá las manos y llevá los pies atrás.",
    "Hacé una flexión, volvé los pies adelante y saltá.",
    "Repetí con ritmo constante.",
  ]),
  e("mountain-climbers", "Mountain climbers", "abs", ["quads", "front_delts"], "peso_corporal", 1, "compound", "plank", [
    "En posición de flexión, con los brazos extendidos.",
    "Llevá una rodilla al pecho y alterná rápido.",
    "Mantené la cadera baja.",
  ]),
  e("remo-ergometro", "Remo ergómetro", "upper_back", ["quads", "glutes", "biceps"], "maquina", 1, "compound", "row_seated", [
    "Empujá primero con las piernas, después llevá el torso atrás.",
    "Terminá tirando del manillar hacia el abdomen.",
    "Volvé en orden inverso: brazos, torso, piernas.",
  ], "Anotá los minutos o metros como repeticiones."),
  e("saltos-cajon", "Saltos al cajón", "quads", ["glutes", "calves"], "peso_corporal", 2, "compound", "squat", [
    "Parate frente a un cajón firme a una altura cómoda.",
    "Saltá con los dos pies y aterrizá suave arriba.",
    "Bajá caminando, no saltando.",
  ]),
];
