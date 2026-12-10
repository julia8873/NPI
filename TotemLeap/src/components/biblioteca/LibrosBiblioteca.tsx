import { useCallback, useEffect, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import {
  buscarLibro,
  DEPARTAMENTOS,
  DESTINO_BIBLIOTECA,
  ESTANTES,
  librosDelEstante,
  reservarLibro,
  tienePrestado,
  type IdEstante,
  type Libro,
  type ReservaLibro,
} from "../../data/biblioteca";
import { useGestureTarget, useLeap } from "../../gestures/hooks";
import { TEXTOS_BIBLIOTECA } from "../../i18n/biblioteca";
import type { Language } from "../../i18n/translations";
import { BotonGesto } from "../BotonGesto";
import { Carrusel } from "../comunes/Carrusel";
import { PistaGesto } from "../comunes/PistaGesto";
import { useAbrirDedos } from "../comunes/useAbrirDedos";
import { useNavegacionCiclica } from "../comunes/useNavegacionCiclica";
import { usePilaVistas } from "../comunes/usePilaVistas";
import { ConfirmarConTui, type Tui } from "../tui/ConfirmarConTui";
import { Estanteria } from "./Estanteria";
import { FichaLibro } from "./FichaLibro";
import { sinAccion } from "../comunes/sinAccion";
import "./LibrosBiblioteca.css";

/** Todo lo que empiece así cuenta como "mano en la mitad de libros". */
const PREFIJO_LIBRO = "biblio-libro";
/** Cada cuánto pasan solos los destacados. */
const MS_ROTACION = 6000;

type VistaLibros = { tipo: "estante" } | { tipo: "ficha"; isbn: string };
const VISTA_INICIAL: VistaLibros = { tipo: "estante" };

function nombresEstante(estante: IdEstante, language: Language): { titulo: string; pestana: string } {
  const departamento = DEPARTAMENTOS.find(({ id }) => id === estante);
  if (departamento) return { titulo: departamento.nombre[language], pestana: departamento.tema[language] };
  const textos = TEXTOS_BIBLIOTECA[language];
  return { titulo: textos.destacadosTitulo, pestana: textos.destacadosPestana };
}

interface LibrosBibliotecaProps {
  /** False mientras la sección los oculta: no escuchan gestos. */
  activo: boolean;
  onLlevame: (destino: string) => void;
  onMisPrestamos: () => void;
  onBookDetailGuideChange: (open: boolean, canReserve: boolean) => void;
}

/**
 * Mitad inferior de Biblioteca: un estante de libros cada vez. Swipe horizontal o flechas pasan libros; juntar y abrir
 * los dedos (gesto propio) pasa al siguiente estante, y las pestañas van directas con el puño. Puño sobre un libro →
 * ficha, donde se reserva (puño mantenido + TUI); palma abierta a la izquierda vuelve al estante. Los destacados pasan solos mientras no haya una mano en esta mitad.
 */
export function LibrosBiblioteca({
  activo,
  onLlevame,
  onMisPrestamos,
  onBookDetailGuideChange,
}: LibrosBibliotecaProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_BIBLIOTECA[language];
  const { hoveredTargetId } = useLeap();
  const [estante, setEstante] = useState<IdEstante>("destacados");
  const [libroPendiente, setLibroPendiente] = useState<Libro | null>(null);
  const [reservasPropias, setReservasPropias] = useState<ReservaLibro[]>([]);
  // Libro que la TUI ya tiene prestado: se avisa en su ficha en vez de reservarlo.
  const [yaPrestado, setYaPrestado] = useState<string | null>(null);
  const { vista, abrir } = usePilaVistas(
    VISTA_INICIAL,
    activo && libroPendiente === null,
    "palma",
  );
  const reportReserveAvailability = useCallback(
    (canReserve: boolean) => onBookDetailGuideChange(true, canReserve),
    [onBookDetailGuideChange],
  );
  useEffect(() => {
    if (vista.tipo === "estante") onBookDetailGuideChange(false, false);
  }, [vista, onBookDetailGuideChange]);
  const libros = librosDelEstante(estante);
  const navegacion = useNavegacionCiclica(libros.length);
  const { paso, mover, irA } = navegacion;
  const viendoEstante = activo && vista.tipo === "estante";

  const cambiarEstante = (nuevo: IdEstante) => {
    setEstante(nuevo);
    irA(0);
  };

  const { ref } = useGestureTarget<HTMLElement>({ id: `${PREFIJO_LIBRO}-panel`, onSelect: sinAccion, priority: 0 });
  useAbrirDedos((idObjetivo) => {
    if (!idObjetivo?.startsWith(PREFIJO_LIBRO)) return;
    cambiarEstante(ESTANTES[(ESTANTES.indexOf(estante) + 1) % ESTANTES.length]);
  }, viendoEstante);

  const manoEncima = hoveredTargetId?.startsWith(PREFIJO_LIBRO) ?? false;
  const rotando = viendoEstante && estante === "destacados" && !manoEncima;
  useEffect(() => {
    if (!rotando) return;
    const espera = window.setTimeout(() => mover("siguiente"), MS_ROTACION);
    return () => window.clearTimeout(espera);
    // `paso`: cada cambio de libro, también a mano, vuelve a empezar la espera.
  }, [rotando, paso, mover]);

  const abrirLibro = (indice: number) => {
    irA(indice);
    abrir({ tipo: "ficha", isbn: libros[indice].isbn });
  };

  const confirmarReserva = (tui: Tui) => {
    if (!libroPendiente) return;
    setLibroPendiente(null);
    // Si ya lo espera otra persona no hay reserva: la ficha lo muestra sola.
    const hoy = new Date();
    if (tienePrestado(tui, libroPendiente.isbn, hoy)) {
      setYaPrestado(libroPendiente.isbn);
      return;
    }
    const reserva = reservarLibro(libroPendiente, tui, hoy);
    if (reserva) setReservasPropias((previas) => [...previas, reserva]);
  };

  return (
    <section ref={ref} className="biblio-libros">
      {vista.tipo === "ficha" ? (
        <FichaLibro
          idBase={PREFIJO_LIBRO}
          libro={buscarLibro(vista.isbn)}
          reservaPropia={reservasPropias.find(({ isbn }) => isbn === vista.isbn)}
          aviso={yaPrestado === vista.isbn ? textos.yaLoTienes : null}
          onReserveAvailabilityChange={reportReserveAvailability}
          onReservar={() => setLibroPendiente(buscarLibro(vista.isbn))}
          onLlevame={() => onLlevame(DESTINO_BIBLIOTECA)}
        />
      ) : (
        <>
          <div className="biblio-pestanas">
            {ESTANTES.map((id) => (
              <BotonGesto
                key={id}
                id={`${PREFIJO_LIBRO}-estante-${id}`}
                className="biblio-pestana"
                active={id === estante}
                onSelect={() => cambiarEstante(id)}
              >
                {nombresEstante(id, language).pestana}
              </BotonGesto>
            ))}
          </div>
          <Carrusel
            idBase={PREFIJO_LIBRO}
            titulo={nombresEstante(estante, language).titulo}
            elementos={libros}
            navegacion={navegacion}
            clave={(libro) => libro.isbn}
            pistas={[textos.pistaDeslizarLibros, textos.pistaAbrirLibro]}
            activo={viendoEstante}
          >
            <Estanteria
              key={estante}
              idBase={PREFIJO_LIBRO}
              libros={libros}
              indice={navegacion.indice}
              onAbrir={abrirLibro}
            />
          </Carrusel>
          <div className="biblio-libros-pie">
            <PistaGesto texto={textos.pistaMasLibros} />
            <BotonGesto id={`${PREFIJO_LIBRO}-prestamos`} className="comun-boton" onSelect={onMisPrestamos}>
              {textos.misPrestamos}
            </BotonGesto>
          </div>
        </>
      )}

      <ConfirmarConTui
        abierto={libroPendiente !== null}
        resumen={libroPendiente && textos.resumenReservaLibro(libroPendiente.titulo)}
        onConfirmada={confirmarReserva}
        onCancelar={() => setLibroPendiente(null)}
        gestoCancelar="palma"
      />
    </section>
  );
}
