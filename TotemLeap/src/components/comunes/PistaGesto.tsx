import "./PistaGesto.css";

interface PistaGestoProps {
  icono: string;
  texto: string;
  /** Late para llamar la atención cuando ese gesto es el siguiente paso. */
  destacada?: boolean;
}

/** Chip que enseña un gesto en pantalla: icono + verbo (p. ej. "✊ Cierra el puño para reservar"). */
export function PistaGesto({ icono, texto, destacada = false }: PistaGestoProps) {
  return (
    <p className={`comun-pista ${destacada ? "is-destacada" : ""}`}>
      <span aria-hidden="true">{icono}</span>
      {texto}
    </p>
  );
}
