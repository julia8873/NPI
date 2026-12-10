import { crearAlmacen } from "../components/comunes/crearAlmacen";
import type { Texto } from "./actividades";
import { desdeIso, diasEntre, esLaborable, fechaIso, hashTexto, sumarDias } from "./simulacion";
import type { Tui } from "./tui";

/**
 * Datos de Biblioteca (Izaro): aulas de estudio con su ocupación, libros por
 * departamento, destacados de la semana y préstamos de cada TUI.
 * Los libros son los de la app Android más algunos de Telecomunicaciones y Matemáticas.
 * Sin backend: ocupación y préstamos se calculan de forma determinista ("sistema externo" simulado).
 */

// ---------- Aulas de estudio ----------

/** Sala en el plano esquemático de la planta (`PlanoAulas`), en % del lado: algo agrandada para apuntarle con la mano. */
export interface PosicionPlano {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface AulaEstudio {
  id: string;
  nombre: Texto;
  planta: number;
  plazas: number;
  equipamiento: Texto[];
  /** Id del marcador del mapa para "Llévame al aula" (las aulas están dentro de la biblioteca). */
  destinoMapa: string;
  posicion: PosicionPlano;
}

const PIZARRA: Texto = { es: "Pizarra", en: "Whiteboard" };
const PANTALLA: Texto = { es: "Pantalla", en: "Screen" };
const ENCHUFES: Texto = { es: "Enchufes", en: "Power sockets" };

/** Id del marcador de la biblioteca en el mapa: salas y libros están dentro. */
export const DESTINO_BIBLIOTECA = "biblioteca";

function aula(numero: number, plazas: number, equipamiento: Texto[], posicion: PosicionPlano): AulaEstudio {
  return {
    id: `aula-estudio-${numero}`,
    nombre: { es: `Sala ${numero}`, en: `Room ${numero}` },
    planta: 1,
    plazas,
    equipamiento,
    destinoMapa: DESTINO_BIBLIOTECA,
    posicion,
  };
}

/**
 * Las 3 salas de trabajo en grupo de la biblioteca de la ETSIIT (6 personas cada una, normativa de la Biblioteca UGR).
 * Posición calcada del plano oficial de la planta 1 (etsiit.ugr.es): las salas cerradas con mesa de seis de las
 * esquinas. El plano no las rotula, así que su ubicación exacta está por confirmar.
 */
export const AULAS_ESTUDIO: AulaEstudio[] = [
  aula(1, 6, [PIZARRA, PANTALLA, ENCHUFES], { x: 74, y: 3, ancho: 22, alto: 21 }),
  aula(2, 6, [PIZARRA, ENCHUFES], { x: 5, y: 77, ancho: 22, alto: 19 }),
  aula(3, 6, [PIZARRA, ENCHUFES], { x: 74, y: 77, ancho: 22, alto: 19 }),
];

export function buscarAula(id: string): AulaEstudio {
  const encontrada = AULAS_ESTUDIO.find((candidata) => candidata.id === id);
  if (!encontrada) throw new Error(`Aula de estudio desconocida: ${id}`);
  return encontrada;
}

/**
 * Horario de las salas en días laborables, en horas enteras (las reservas van por horas; la biblioteca abre
 * de 8:30 a 20:30).
 */
export const HORARIO_AULAS = { apertura: 9, cierre: 20 };
/** Tope de la reserva, en horas. */
export const MAX_HORAS_RESERVA = 3;
/** Porcentaje de horas que salen ocupadas "por otros estudiantes". */
const PORCENTAJE_HORAS_OCUPADAS = 45;

export interface ReservaAula {
  aulaId: string;
  fecha: string;
  /** Hora entera de inicio: la franja en curso o una posterior de hoy. */
  horaInicio: number;
  horas: number;
  /** Número de la TUI (sin el titular: el tótem no guarda nombres). */
  tui: string;
}

/** Reservas confirmadas en esta sesión del tótem: sus horas pasan a ocupadas. */
export const reservasAulas = crearAlmacen<ReservaAula[]>([]);

function horaOcupada(aula: AulaEstudio, fecha: string, hora: number, reservas: readonly ReservaAula[]): boolean {
  const reservada = reservas.some(
    (reserva) =>
      reserva.aulaId === aula.id &&
      reserva.fecha === fecha &&
      hora >= reserva.horaInicio &&
      hora < reserva.horaInicio + reserva.horas,
  );
  return reservada || hashTexto(`${aula.id} ${fecha} ${hora}`) % 100 < PORCENTAJE_HORAS_OCUPADAS;
}

/**
 * Guarda la reserva si es de hoy, no empieza antes de la franja en curso de `ahora`, todas sus horas siguen libres y
 * acaba antes del cierre; si no, devuelve false (p. ej. pasó la hora o la cogieron mientras se pasaba la TUI).
 */
export function reservarAula(reserva: ReservaAula, ahora: Date): boolean {
  const aula = buscarAula(reserva.aulaId);
  const fin = reserva.horaInicio + reserva.horas;
  if (reserva.fecha !== fechaIso(ahora) || reserva.horaInicio < ahora.getHours()) return false;
  if (reserva.horas < 1 || reserva.horas > MAX_HORAS_RESERVA || fin > HORARIO_AULAS.cierre) return false;
  for (let hora = reserva.horaInicio; hora < fin; hora++) {
    if (horaOcupada(aula, reserva.fecha, hora, reservasAulas.leer())) return false;
  }
  reservasAulas.actualizar((previas) => [...previas, reserva]);
  return true;
}

export interface FranjaAula {
  hora: number;
  libre: boolean;
}

/** Franjas de hoy desde la hora en curso hasta el cierre ([] si está cerrado). */
export function franjasAula(aula: AulaEstudio, ahora: Date, reservas: readonly ReservaAula[] = []): FranjaAula[] {
  const horaActual = ahora.getHours();
  if (!esLaborable(ahora) || horaActual < HORARIO_AULAS.apertura || horaActual >= HORARIO_AULAS.cierre) return [];
  const fecha = fechaIso(ahora);
  return Array.from({ length: HORARIO_AULAS.cierre - horaActual }, (_, i) => {
    const hora = horaActual + i;
    return { hora, libre: !horaOcupada(aula, fecha, hora, reservas) };
  });
}

/** Horas libres seguidas desde `hora` (0 si esa hora está ocupada o no está en las franjas). */
export function horasLibresDesde(franjas: readonly FranjaAula[], hora: number): number {
  const inicio = franjas.findIndex((franja) => franja.hora === hora);
  if (inicio === -1) return 0;
  const siguienteOcupada = franjas.findIndex((franja, i) => i >= inicio && !franja.libre);
  return (siguienteOcupada === -1 ? franjas.length : siguienteOcupada) - inicio;
}

export type OcupacionAula =
  | { tipo: "cerrada" }
  /** Libre ahora; `hasta` = hora en que la ocupan o cierra. */
  | { tipo: "libre"; hasta: number; horasSeguidas: number }
  /** Ocupada ahora; `libreA` = próxima hora libre de hoy, o null si no queda ninguna. */
  | { tipo: "ocupada"; libreA: number | null };

/** Estado del aula ahora mismo (para colorear el plano y la ficha). Pasar `reservasAulas.useValor()`. */
export function ocupacionAula(aula: AulaEstudio, ahora: Date, reservas: readonly ReservaAula[] = []): OcupacionAula {
  const franjas = franjasAula(aula, ahora, reservas);
  if (franjas.length === 0) return { tipo: "cerrada" };
  if (!franjas[0].libre) {
    return { tipo: "ocupada", libreA: franjas.find((franja) => franja.libre)?.hora ?? null };
  }
  const primeraOcupada = franjas.findIndex((franja) => !franja.libre);
  const horasSeguidas = primeraOcupada === -1 ? franjas.length : primeraOcupada;
  return { tipo: "libre", hasta: franjas[0].hora + horasSeguidas, horasSeguidas };
}

/** Por debajo de estas horas libres seguidas, la sala sale como "libre poco rato". */
const HORAS_POCO_RATO = 2;

/** Cómo se pinta un aula en el plano: color + icono. `pocoRato` = libre ahora, pero menos de `HORAS_POCO_RATO`. */
export type EstadoEnPlano = "libre" | "pocoRato" | "ocupada" | "tuya" | "cerrada";

/** Estado del plano a partir de la ocupación; `esTuya` lo decide la pantalla (reserva hecha por quien la usa). */
export function estadoEnPlano(ocupacion: OcupacionAula, esTuya: boolean): EstadoEnPlano {
  if (esTuya) return "tuya";
  if (ocupacion.tipo !== "libre") return ocupacion.tipo;
  return ocupacion.horasSeguidas < HORAS_POCO_RATO ? "pocoRato" : "libre";
}

/** True si la reserva es de hoy y aún no ha terminado. */
export function reservaEnCurso(reserva: ReservaAula, ahora: Date): boolean {
  return reserva.fecha === fechaIso(ahora) && ahora.getHours() < reserva.horaInicio + reserva.horas;
}

// ---------- Libros ----------

export const IDS_DEPARTAMENTO = ["ccia", "lsi", "atc", "tstc", "matematicas"] as const;
export type IdDepartamento = (typeof IDS_DEPARTAMENTO)[number];

export interface Departamento {
  id: IdDepartamento;
  nombre: Texto;
  /** Nombre corto para la pestaña de su estante. */
  tema: Texto;
}

export const DEPARTAMENTOS: Departamento[] = [
  { id: "ccia", nombre: { es: "Ciencias de la Computación e IA", en: "Computer Science and AI" }, tema: { es: "Computación e IA", en: "Computing & AI" } },
  { id: "lsi", nombre: { es: "Lenguajes y Sistemas Informáticos", en: "Software Engineering" }, tema: { es: "Software", en: "Software" } },
  { id: "atc", nombre: { es: "Arquitectura de Computadores", en: "Computer Architecture" }, tema: { es: "Arquitectura", en: "Architecture" } },
  { id: "tstc", nombre: { es: "Telemática y Comunicaciones", en: "Telematics and Communications" }, tema: { es: "Redes y señal", en: "Networks & signals" } },
  { id: "matematicas", nombre: { es: "Matemáticas", en: "Mathematics" }, tema: { es: "Matemáticas", en: "Maths" } },
];

export interface Libro {
  /** ISBN-13: identifica el libro y sirve para buscarlo en el catálogo. */
  isbn: string;
  titulo: string;
  autores: string;
  editorial: string;
  anio: number;
  departamento: IdDepartamento;
  /** Color del lomo: el dominante de su portada, oscurecido para que se lea el título en blanco. */
  color: string;
  ejemplaresTotales: number;
  ejemplaresDisponibles: number;
  signatura: string;
  planta: number;
  estanteria: number;
}

type DatosLibro = Omit<Libro, "departamento">;

function librosDe(departamento: IdDepartamento, datos: DatosLibro[]): Libro[] {
  return datos.map((libro) => ({ ...libro, departamento }));
}

// prettier-ignore
export const LIBROS: Libro[] = [
  ...librosDe("ccia", [
    { isbn: "9780262033848", color: "#5a6d76", titulo: "Introduction to Algorithms", autores: "Cormen, Leiserson, Rivest, Stein", editorial: "MIT Press", anio: 2009, ejemplaresTotales: 6, ejemplaresDisponibles: 2, signatura: "004.421 COR int", planta: 1, estanteria: 12 },
    { isbn: "9780321573513", color: "#da172a", titulo: "Algorithms", autores: "Robert Sedgewick, Kevin Wayne", editorial: "Addison-Wesley", anio: 2011, ejemplaresTotales: 4, ejemplaresDisponibles: 0, signatura: "004.421 SED alg", planta: 1, estanteria: 12 },
    { isbn: "9780201896831", color: "#6b6b6b", titulo: "The Art of Computer Programming, Vol. 1", autores: "Donald E. Knuth", editorial: "Addison-Wesley", anio: 1997, ejemplaresTotales: 2, ejemplaresDisponibles: 1, signatura: "004.421 KNU art", planta: 1, estanteria: 12 },
    { isbn: "9780136042594", color: "#373638", titulo: "Artificial Intelligence: A Modern Approach", autores: "Stuart Russell, Peter Norvig", editorial: "Prentice Hall", anio: 2010, ejemplaresTotales: 6, ejemplaresDisponibles: 1, signatura: "004.8 RUS art", planta: 2, estanteria: 3 },
    { isbn: "9780387310732", color: "#826645", titulo: "Pattern Recognition and Machine Learning", autores: "Christopher M. Bishop", editorial: "Springer", anio: 2006, ejemplaresTotales: 3, ejemplaresDisponibles: 1, signatura: "004.85 BIS pat", planta: 2, estanteria: 3 },
    { isbn: "9780262035613", color: "#566e78", titulo: "Deep Learning", autores: "Goodfellow, Bengio, Courville", editorial: "MIT Press", anio: 2016, ejemplaresTotales: 3, ejemplaresDisponibles: 0, signatura: "004.85 GOO dee", planta: 2, estanteria: 3 },
    { isbn: "9780321455369", color: "#9c1e21", titulo: "Introduction to Automata Theory, Languages, and Computation", autores: "Hopcroft, Motwani, Ullman", editorial: "Pearson", anio: 2006, ejemplaresTotales: 4, ejemplaresDisponibles: 2, signatura: "004.4 HOP int", planta: 2, estanteria: 5 },
  ]),
  ...librosDe("lsi", [
    { isbn: "9780131103627", color: "#6b6b6b", titulo: "The C Programming Language", autores: "Brian W. Kernighan, Dennis M. Ritchie", editorial: "Prentice Hall", anio: 1988, ejemplaresTotales: 5, ejemplaresDisponibles: 3, signatura: "004.438C KER cpr", planta: 1, estanteria: 14 },
    { isbn: "9780321563842", color: "#567191", titulo: "The C++ Programming Language", autores: "Bjarne Stroustrup", editorial: "Addison-Wesley", anio: 2013, ejemplaresTotales: 5, ejemplaresDisponibles: 2, signatura: "004.438C++ STR cpp", planta: 1, estanteria: 14 },
    { isbn: "9780134685991", color: "#6b6b6b", titulo: "Effective Java", autores: "Joshua Bloch", editorial: "Addison-Wesley", anio: 2018, ejemplaresTotales: 3, ejemplaresDisponibles: 3, signatura: "004.438JAV BLO eff", planta: 1, estanteria: 14 },
    { isbn: "9780132350884", color: "#0a0b10", titulo: "Clean Code", autores: "Robert C. Martin", editorial: "Prentice Hall", anio: 2008, ejemplaresTotales: 4, ejemplaresDisponibles: 1, signatura: "004.41 MAR cle", planta: 1, estanteria: 15 },
    { isbn: "9780201633610", color: "#6b6b6b", titulo: "Design Patterns", autores: "Gamma, Helm, Johnson, Vlissides", editorial: "Addison-Wesley", anio: 1994, ejemplaresTotales: 3, ejemplaresDisponibles: 0, signatura: "004.41 GAM des", planta: 1, estanteria: 15 },
    { isbn: "9780133943030", color: "#3c7189", titulo: "Software Engineering", autores: "Ian Sommerville", editorial: "Pearson", anio: 2015, ejemplaresTotales: 6, ejemplaresDisponibles: 4, signatura: "004.41 SOM sof", planta: 1, estanteria: 15 },
    { isbn: "9780321486813", color: "#75625e", titulo: "Compilers: Principles, Techniques, and Tools", autores: "Aho, Lam, Sethi, Ullman", editorial: "Pearson", anio: 2006, ejemplaresTotales: 4, ejemplaresDisponibles: 3, signatura: "004.4 AHO com", planta: 2, estanteria: 5 },
    { isbn: "9780133970777", color: "#905e4a", titulo: "Fundamentals of Database Systems", autores: "Ramez Elmasri, Shamkant B. Navathe", editorial: "Pearson", anio: 2016, ejemplaresTotales: 5, ejemplaresDisponibles: 2, signatura: "004.65 ELM fun", planta: 1, estanteria: 19 },
  ]),
  ...librosDe("atc", [
    { isbn: "9780133591620", color: "#6b3b3f", titulo: "Modern Operating Systems", autores: "Andrew S. Tanenbaum, Herbert Bos", editorial: "Pearson", anio: 2014, ejemplaresTotales: 5, ejemplaresDisponibles: 2, signatura: "004.451 TAN mod", planta: 1, estanteria: 16 },
    { isbn: "9781118063330", color: "#456a7d", titulo: "Operating System Concepts", autores: "Silberschatz, Galvin, Gagne", editorial: "Wiley", anio: 2012, ejemplaresTotales: 4, ejemplaresDisponibles: 1, signatura: "004.451 SIL ope", planta: 1, estanteria: 16 },
    { isbn: "9780124077263", color: "#6b6b6b", titulo: "Computer Organization and Design", autores: "David A. Patterson, John L. Hennessy", editorial: "Morgan Kaufmann", anio: 2013, ejemplaresTotales: 5, ejemplaresDisponibles: 3, signatura: "004.2 PAT com", planta: 1, estanteria: 17 },
    { isbn: "9780128119051", color: "#463133", titulo: "Computer Architecture: A Quantitative Approach", autores: "John L. Hennessy, David A. Patterson", editorial: "Morgan Kaufmann", anio: 2017, ejemplaresTotales: 3, ejemplaresDisponibles: 1, signatura: "004.2 HEN com", planta: 1, estanteria: 17 },
    { isbn: "9780465050659", color: "#7c6e17", titulo: "The Design of Everyday Things", autores: "Donald A. Norman", editorial: "Basic Books", anio: 2013, ejemplaresTotales: 3, ejemplaresDisponibles: 2, signatura: "004.5 NOR des", planta: 1, estanteria: 20 },
    { isbn: "9780134380384", color: "#3a2634", titulo: "Designing the User Interface", autores: "Shneiderman, Plaisant, Cohen, Jacobs, Elmqvist", editorial: "Pearson", anio: 2016, ejemplaresTotales: 2, ejemplaresDisponibles: 0, signatura: "004.5 SHN des", planta: 1, estanteria: 20 },
  ]),
  ...librosDe("tstc", [
    { isbn: "9780133594140", color: "#432f21", titulo: "Computer Networking: A Top-Down Approach", autores: "James F. Kurose, Keith W. Ross", editorial: "Pearson", anio: 2016, ejemplaresTotales: 6, ejemplaresDisponibles: 0, signatura: "004.7 KUR com", planta: 1, estanteria: 18 },
    { isbn: "9780134444284", color: "#505687", titulo: "Cryptography and Network Security", autores: "William Stallings", editorial: "Pearson", anio: 2017, ejemplaresTotales: 3, ejemplaresDisponibles: 2, signatura: "004.056 STA cry", planta: 1, estanteria: 18 },
    { isbn: "9780132126953", color: "#3d60ac", titulo: "Computer Networks", autores: "Andrew S. Tanenbaum, David J. Wetherall", editorial: "Pearson", anio: 2011, ejemplaresTotales: 4, ejemplaresDisponibles: 2, signatura: "004.7 TAN com", planta: 1, estanteria: 18 },
    { isbn: "9780138147570", color: "#826777", titulo: "Signals and Systems", autores: "Alan V. Oppenheim, Alan S. Willsky", editorial: "Prentice Hall", anio: 1997, ejemplaresTotales: 4, ejemplaresDisponibles: 1, signatura: "621.391 OPP sig", planta: 2, estanteria: 8 },
  ]),
  ...librosDe("matematicas", [
    { isbn: "9781259676512", color: "#712c26", titulo: "Discrete Mathematics and Its Applications", autores: "Kenneth H. Rosen", editorial: "McGraw-Hill", anio: 2018, ejemplaresTotales: 5, ejemplaresDisponibles: 2, signatura: "519.1 ROS dis", planta: 2, estanteria: 10 },
    { isbn: "9780321982384", color: "#163f8e", titulo: "Linear Algebra and Its Applications", autores: "David C. Lay, Steven R. Lay, Judi J. McDonald", editorial: "Pearson", anio: 2016, ejemplaresTotales: 6, ejemplaresDisponibles: 4, signatura: "512.64 LAY lin", planta: 2, estanteria: 10 },
    { isbn: "9780914098911", color: "#2a2a29", titulo: "Calculus", autores: "Michael Spivak", editorial: "Publish or Perish", anio: 2008, ejemplaresTotales: 3, ejemplaresDisponibles: 1, signatura: "517 SPI cal", planta: 2, estanteria: 11 },
    { isbn: "9780201558029", color: "#0d0c0a", titulo: "Concrete Mathematics", autores: "Graham, Knuth, Patashnik", editorial: "Addison-Wesley", anio: 1994, ejemplaresTotales: 2, ejemplaresDisponibles: 1, signatura: "519.1 GRA con", planta: 2, estanteria: 11 },
  ]),
];

/** Destacados de la semana (vista inicial de libros). */
export const ISBN_DESTACADOS = [
  "9780136042594",
  "9780465050659",
  "9780132350884",
  "9780133594140",
  "9781259676512",
  "9780262035613",
] as const;

export function buscarLibro(isbn: string): Libro {
  const encontrado = LIBROS.find((libro) => libro.isbn === isbn);
  if (!encontrado) throw new Error(`Libro desconocido: ${isbn}`);
  return encontrado;
}

export function librosDestacados(): Libro[] {
  return ISBN_DESTACADOS.map(buscarLibro);
}

export function librosDelDepartamento(departamento: IdDepartamento): Libro[] {
  return LIBROS.filter((libro) => libro.departamento === departamento);
}

/** Estantes de la sección, en el orden en que se recorren: destacados y luego un departamento cada uno. */
export const ESTANTES = ["destacados", ...IDS_DEPARTAMENTO] as const;
export type IdEstante = (typeof ESTANTES)[number];

export function librosDelEstante(estante: IdEstante): Libro[] {
  return estante === "destacados" ? librosDestacados() : librosDelDepartamento(estante);
}

function primerLaborableDesde(fecha: Date): Date {
  let dia = fecha;
  while (!esLaborable(dia)) dia = sumarDias(dia, 1);
  return dia;
}

/** Días laborables para recoger un libro prestado desde que lo devuelven. */
const DIAS_PARA_RECOGER = 3;

function sumarLaborables(fecha: Date, dias: number): Date {
  let dia = fecha;
  for (let i = 0; i < dias; i++) dia = primerLaborableDesde(sumarDias(dia, 1));
  return dia;
}

/**
 * Reserva de un libro. `estante`: había ejemplar y se guarda en el mostrador hasta `fecha`;
 * `prestado`: se recoge a partir de `fecha`, cuando lo devuelven.
 */
export interface ReservaLibro {
  isbn: string;
  tui: string;
  tipo: "estante" | "prestado";
  /** "AAAA-MM-DD" */
  fecha: string;
  /** "AAAA-MM-DD": último día para recogerlo; después la reserva deja de contar. */
  caduca: string;
}

/** Libros reservados en esta sesión del tótem. */
export const reservasLibros = crearAlmacen<ReservaLibro[]>([]);

export type DisponibilidadLibro =
  | { tipo: "disponible"; ejemplares: number }
  /** `devolucion`: día laborable ("AAAA-MM-DD") en que vuelve el primero; `reservado`: ya lo espera alguien. */
  | { tipo: "prestado"; devolucion: string; reservado: boolean };

function reservasVigentes(isbn: string, hoy: Date, reservas: readonly ReservaLibro[]): ReservaLibro[] {
  return reservas.filter((reserva) => reserva.isbn === isbn && reserva.caduca >= fechaIso(hoy));
}

/** Ejemplares que quedan sin contar los guardados en el mostrador. Pasar `reservasLibros.useValor()`. */
export function disponibilidadLibro(
  libro: Libro,
  hoy: Date,
  reservas: readonly ReservaLibro[] = [],
): DisponibilidadLibro {
  const vigentes = reservasVigentes(libro.isbn, hoy, reservas);
  // Quien espera un libro prestado se queda el primer ejemplar que vuelva, aunque sea uno guardado que caducó.
  const enEspera = vigentes.find(({ tipo }) => tipo === "prestado");
  const apartados = vigentes.filter(({ tipo }) => tipo === "estante").length + (enEspera ? 1 : 0);
  const ejemplares = libro.ejemplaresDisponibles - apartados;
  if (ejemplares > 0) return { tipo: "disponible", ejemplares };
  // La fecha de la reserva en espera manda: si no, la devolución simulada cambiaría de un día a otro.
  const devolucion = enEspera?.fecha ?? fechaIso(primerLaborableDesde(sumarDias(hoy, 2 + (hashTexto(libro.isbn) % 10))));
  return { tipo: "prestado", devolucion, reservado: enEspera !== undefined };
}

/**
 * Reserva el libro para esa TUI y devuelve la reserva; si ya tenía una, devuelve esa misma (no gasta otro ejemplar).
 * Null si está prestado y otra persona lo espera ya.
 */
export function reservarLibro(libro: Libro, tui: Tui, hoy: Date): ReservaLibro | null {
  const reservas = reservasLibros.leer();
  const anterior = reservasVigentes(libro.isbn, hoy, reservas).find((reserva) => reserva.tui === tui.numero);
  if (anterior) return anterior;
  const disponibilidad = disponibilidadLibro(libro, hoy, reservas);
  if (disponibilidad.tipo === "prestado" && disponibilidad.reservado) return null;
  const base = { isbn: libro.isbn, tui: tui.numero };
  const siguienteLaborable = fechaIso(sumarLaborables(hoy, 1));
  const reserva: ReservaLibro =
    disponibilidad.tipo === "disponible"
      ? { ...base, tipo: "estante", fecha: siguienteLaborable, caduca: siguienteLaborable }
      : {
          ...base,
          tipo: "prestado",
          fecha: disponibilidad.devolucion,
          caduca: fechaIso(sumarLaborables(desdeIso(disponibilidad.devolucion), DIAS_PARA_RECOGER)),
        };
  reservasLibros.actualizar((previas) => [...previas, reserva]);
  return reserva;
}

/** Imagen de la portada, guardada en el proyecto: el tótem no depende de internet. */
export function urlPortada(libro: Libro): string {
  return `/portadas/${libro.isbn}.jpg`;
}

// ---------- Préstamos ----------

export const DIAS_POR_RENOVACION = 15;
export const MAX_RENOVACIONES = 2;
/** A partir de cuántos días para devolver se avisa de que vence. */
export const DIAS_AVISO_VENCIMIENTO = 2;

export interface Prestamo {
  tui: string;
  isbn: string;
  /** "AAAA-MM-DD" */
  devolucion: string;
  renovaciones: number;
}

/** Renovaciones hechas en el tótem en esta sesión, por clave `tui isbn`. */
export const renovacionesHechas = crearAlmacen<Record<string, number>>({});

function clavePrestamo(tui: string, isbn: string): string {
  return `${tui} ${isbn}`;
}

/** Días que faltan para devolver (negativo si ya ha vencido). */
export function diasParaDevolver(prestamo: Prestamo, hoy: Date): number {
  return diasEntre(hoy, desdeIso(prestamo.devolucion));
}

/** True si esa TUI ya tiene el libro en préstamo: entonces no se puede reservar. */
export function tienePrestado(tui: Tui, isbn: string, hoy: Date): boolean {
  return prestamosDe(tui, hoy).some((prestamo) => prestamo.isbn === isbn);
}

export function puedeRenovar(prestamo: Prestamo): boolean {
  return prestamo.renovaciones < MAX_RENOVACIONES;
}

/**
 * Préstamos simulados de esa TUI: 2 o 3 libros distintos, el primero vence en 1 día.
 * Deterministas por TUI y relativos a `hoy`. Pasar `renovacionesHechas.useValor()`.
 */
export function prestamosDe(tui: Tui, hoy: Date, renovaciones: Record<string, number> = {}): Prestamo[] {
  const semilla = hashTexto(tui.numero);
  const cantidad = 2 + (semilla % 2);
  const diasHastaDevolucion = [1, 6 + (semilla % 5), 13 + (semilla % 7)];
  const elegidos = new Set<string>();
  for (let intento = 0; elegidos.size < cantidad; intento++) {
    elegidos.add(LIBROS[hashTexto(`${tui.numero} ${intento}`) % LIBROS.length].isbn);
  }
  return [...elegidos].map((isbn, i) => {
    const renovadasAntes = hashTexto(`${tui.numero} ${isbn}`) % MAX_RENOVACIONES;
    const renovadasAqui = renovaciones[clavePrestamo(tui.numero, isbn)] ?? 0;
    const devolucion = sumarDias(hoy, diasHastaDevolucion[i] + renovadasAqui * DIAS_POR_RENOVACION);
    return { tui: tui.numero, isbn, devolucion: fechaIso(devolucion), renovaciones: renovadasAntes + renovadasAqui };
  });
}

/** Renueva el préstamo (+15 días). Devuelve false si ya agotó las renovaciones. */
export function renovar(prestamo: Prestamo): boolean {
  if (!puedeRenovar(prestamo)) return false;
  const clave = clavePrestamo(prestamo.tui, prestamo.isbn);
  renovacionesHechas.actualizar((previas) => ({ ...previas, [clave]: (previas[clave] ?? 0) + 1 }));
  return true;
}
