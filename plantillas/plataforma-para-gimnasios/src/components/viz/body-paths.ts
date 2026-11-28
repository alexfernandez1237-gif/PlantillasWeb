/**
 * Mapa muscular dibujado a mano para esta plantilla (vectores propios, sin recursos de terceros).
 * Coordenadas en un lienzo de 200 × 460. Cada forma se define para la mitad izquierda del dibujo
 * y se espeja; las que tienen `center` se dibujan una sola vez.
 */
import type { MuscleId } from "@/data/muscles";

export type BodyShape = { id: MuscleId; d: string; center?: boolean };

/** Silueta base (mitad izquierda). */
export const SILHOUETTE = [
  // cabeza
  "M100 8 C88 8 81 18 81 32 C81 44 86 53 93 57 L93 66 L100 66 Z",
  // torso y pierna
  "M100 64 L92 64 C88 72 76 77 60 79 C47 81 40 92 41 107 C42 116 46 121 53 122 C58 140 62 168 66 200 C64 214 62 228 62 244 C58 272 58 304 63 332 C63 342 63 348 65 354 C61 374 62 398 67 420 L64 434 C64 441 70 445 82 445 L95 445 C97 439 93 430 90 421 C93 398 95 372 92 352 C94 342 94 334 92 327 C96 300 98 272 98 256 L100 252 Z",
  // brazo
  "M45 100 C40 114 38 132 40 152 C38 168 34 184 32 202 C29 216 28 228 29 238 C26 248 26 260 31 268 C35 273 40 269 41 260 L41 240 C46 222 52 202 57 180 C61 162 63 142 62 122 Z",
];

export const FRONT: BodyShape[] = [
  { id: "traps", d: "M91 66 C86 72 76 77 62 80 L77 84 C83 81 88 77 92 73 Z" },
  { id: "side_delts", d: "M58 82 C48 83 42 93 43 106 C44 112 46 116 49 119 L52 104 C52 95 55 88 58 82 Z" },
  { id: "front_delts", d: "M62 82 C57 88 55 96 55 106 L57 121 C63 112 69 102 77 92 C73 86 68 83 62 82 Z" },
  { id: "chest", d: "M98 88 L81 87 C74 92 67 102 61 117 C65 127 73 133 85 134 C91 134 95 132 98 129 Z" },
  { id: "biceps", d: "M55 124 C49 132 45 145 45 158 C46 166 51 169 56 165 C60 153 62 139 61 125 Z" },
  { id: "forearms", d: "M43 172 C37 186 34 204 33 225 L40 230 C44 211 50 193 55 175 Z" },
  { id: "abs", d: "M99 138 L88 139 C86 146 86 151 87 157 L99 157 Z" },
  { id: "abs", d: "M99 161 L87 161 C86 168 86 173 87 179 L99 179 Z" },
  { id: "abs", d: "M99 183 L87 183 C87 191 88 197 90 203 L99 204 Z" },
  { id: "abs", d: "M99 208 L91 207 C93 220 95 232 99 239 Z" },
  { id: "obliques", d: "M84 139 C77 138 71 141 66 147 C68 167 70 187 76 204 C80 208 84 210 88 207 C85 190 83 168 84 139 Z" },
  { id: "quads", d: "M71 238 C65 258 63 285 66 312 C68 322 72 330 78 334 L82 333 C82 302 84 272 88 244 C83 240 77 238 71 238 Z" },
  { id: "quads", d: "M91 247 C87 274 85 304 86 333 L90 332 C92 316 95 296 96 272 Z" },
  { id: "adductors", d: "M97 253 C96 268 96 282 97 294 L99 292 L99 250 Z" },
  { id: "calves", d: "M70 352 C66 368 66 386 70 404 L76 404 C76 386 78 368 80 352 Z" },
  { id: "calves", d: "M90 354 C92 370 92 388 88 404 L84 404 C84 386 84 370 86 354 Z" },
];

export const BACK: BodyShape[] = [
  { id: "traps", d: "M99 64 C94 72 84 78 63 82 C73 89 82 101 89 117 L99 140 Z" },
  { id: "side_delts", d: "M58 82 C48 83 42 93 43 106 C44 112 46 116 49 119 L52 104 C52 95 55 88 58 82 Z" },
  { id: "rear_delts", d: "M61 85 C57 90 55 97 55 106 L57 118 C62 109 67 101 74 93 C70 88 66 86 61 85 Z" },
  { id: "upper_back", d: "M76 95 C69 101 64 110 62 120 C70 125 79 127 87 125 L86 113 C83 105 80 99 76 95 Z" },
  { id: "lats", d: "M63 125 C64 147 69 171 79 192 C84 196 88 196 91 194 L91 132 C83 130 72 129 63 125 Z" },
  { id: "lower_back", d: "M98 145 L94 147 C93 170 92 192 91 210 C92 219 95 224 98 226 Z" },
  { id: "triceps", d: "M46 120 C42 133 41 148 43 162 C46 168 52 168 56 162 C58 148 60 135 60 124 Z" },
  { id: "forearms", d: "M43 172 C37 186 34 204 33 225 L40 230 C44 211 50 193 55 175 Z" },
  { id: "glutes", d: "M99 232 C90 227 78 227 70 233 C64 245 64 259 70 269 C80 275 92 275 99 269 Z" },
  { id: "hamstrings", d: "M70 276 C66 294 66 313 70 331 L80 334 C82 316 82 296 82 278 Z" },
  { id: "hamstrings", d: "M85 278 C86 297 86 316 84 334 L91 330 C95 311 95 293 94 278 Z" },
  { id: "adductors", d: "M97 278 C96 288 96 297 97 305 L99 303 L99 278 Z" },
  { id: "calves", d: "M68 350 C64 363 64 379 70 393 C74 397 78 395 80 389 L80 352 Z" },
  { id: "calves", d: "M83 352 L83 391 C86 397 90 395 92 389 C96 375 94 361 90 350 Z" },
];
