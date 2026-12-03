import { useAccessibility } from "../../context/AccessibilityContext";
import { AULAS_ESTUDIO, type EstadoEnPlano } from "../../data/biblioteca";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import { BotonGesto } from "../BotonGesto";
import { EstadoSala, SimboloEstado } from "./EstadoSala";

interface PlanoAulasProps {
  /** Estado de cada sala por id. */
  estados: Record<string, EstadoEnPlano>;
  onAbrir: (aulaId: string) => void;
}

const ESTADOS_LEYENDA: EstadoEnPlano[] = ["libre", "pocoRato", "ocupada", "tuya"];

/**
 * Planta 1 de la biblioteca, esquemática (calcada del plano oficial, lienzo de 100 × 100): rodea el patio y se entra
 * por la esquina de arriba a la izquierda, desde las escaleras. El segundo trazo es el hueco del patio.
 */
const CONTORNO_PLANTA = "M40 3H96V96H5V46H18V30L40 16Z M48 26H76V80H27V44Z";
type Rectangulo = [x: number, y: number, ancho: number, alto: number];
/** Mesas de lectura: solo para que se reconozca la sala de lectura (fuera de las salas de grupo). */
const MESAS: Rectangulo[] = [
  ...[50, 58, 66].map((x): Rectangulo => [x, 5, 3, 9]),
  ...[30, 38, 46, 54, 62, 70].map((y): Rectangulo => [84, y, 9, 3]),
  ...[50, 57, 64, 71].map((y): Rectangulo => [9, y, 9, 3]),
  ...[34, 42, 56, 64].map((x): Rectangulo => [x, 84, 3, 9]),
];

/** Dibujo de la planta (sin las salas): suelo, mesas, patio y entrada. */
function PlantaBiblioteca() {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path className="biblio-plano-suelo" d={CONTORNO_PLANTA} fillRule="evenodd" />
      {MESAS.map(([x, y, ancho, alto]) => (
        <rect key={`${x}-${y}`} className="biblio-plano-mesa" x={x} y={y} width={ancho} height={alto} rx={0.8} />
      ))}
      <circle className="biblio-plano-patio" cx={52} cy={53} r={19} />
      <text className="biblio-plano-rotulo" x={52} y={54.5}>
        {textos.patio}
      </text>
      {/* Entrada: hueco en la pared y flecha desde las escaleras */}
      <line className="biblio-plano-puerta" x1={25.5} y1={25.2} x2={32.5} y2={20.8} />
      <path className="biblio-plano-flecha" d="M18 15.5L28 23M28 23l-1-4.3M28 23l-4.4.4" />
      <text className="biblio-plano-entrada" x={15} y={12}>
        {textos.entrada}
      </text>
      <text className="biblio-plano-planta" x={5} y={5}>
        {textos.planta(1)}
      </text>
    </svg>
  );
}

/**
 * Plano de la planta 1 con las salas de trabajo en grupo en su sitio, del color de su estado: cada sala es el
 * botón (la mano encima la resalta y el puño la abre). La leyenda va debajo para no cargar el plano.
 */
export function PlanoAulas({ estados, onAbrir }: PlanoAulasProps) {
  const { language } = useAccessibility();

  return (
    <>
      <div className="biblio-plano">
        <PlantaBiblioteca />
        {AULAS_ESTUDIO.map((aula) => {
          const { x, y, ancho, alto } = aula.posicion;
          const estado = estados[aula.id];
          return (
            <div
              key={aula.id}
              className="biblio-sala-hueco"
              style={{ left: `${x}%`, top: `${y}%`, width: `${ancho}%`, height: `${alto}%` }}
            >
              <BotonGesto
                id={`biblio-aula-${aula.id}`}
                className={`biblio-sala is-${estado}`}
                ariaLabel={`${aula.nombre[language]}: ${TEXTOS_BIBLIOTECA[language].estados[estado]}`}
                onSelect={() => onAbrir(aula.id)}
              >
                <span className="biblio-sala-nombre">{aula.nombre[language]}</span>
                <SimboloEstado estado={estado} />
              </BotonGesto>
            </div>
          );
        })}
      </div>
      <ul className="biblio-leyenda">
        {ESTADOS_LEYENDA.map((estado) => (
          <li key={estado}>
            <EstadoSala estado={estado} />
          </li>
        ))}
      </ul>
    </>
  );
}
