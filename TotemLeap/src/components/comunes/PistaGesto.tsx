import "./PistaGesto.css";

interface PistaGestoProps {
  /** Opcional: Secretaría y Biblioteca indican los gestos solo con texto. */
  icono?: string;
  texto: string;
  /** Late para llamar la atención cuando ese gesto es el siguiente paso. */
  destacada?: boolean;
}

/** Chip que enseña un gesto en pantalla: verbo y, si se quiere, un icono (p. ej. "Cierra el puño para reservar"). */
export function PistaGesto({ icono, texto, destacada = false }: PistaGestoProps) {
  return (
    <p className={`comun-pista ${destacada ? "is-destacada" : ""}`}>
      {icono && <span aria-hidden="true">{icono}</span>}
      {texto}
    </p>
  );
}
