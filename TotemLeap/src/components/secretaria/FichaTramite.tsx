import { useAccessibility } from "../../context/AccessibilityContext";
import { estadoPlazo, type EstadoPlazo, type Tramite } from "../../data/secretaria";
import type { Language } from "../../i18n/translations";
import { formatearFechaCorta } from "../../i18n/comun";
import { TEXTOS_SECRETARIA, type TextosSecretaria } from "../../i18n/secretaria";

/** A partir de cuántos días el cierre se cuenta hacia atrás ("Cierra en N días") en vez de dar la fecha. */
const DIAS_AVISO_CIERRE = 7;

interface EtiquetaPlazo {
  texto: string;
  clase: string;
}

function etiquetaPlazo(estado: EstadoPlazo, textos: TextosSecretaria, language: Language): EtiquetaPlazo {
  switch (estado.tipo) {
    case "abierto":
      return estado.diasParaCierre <= DIAS_AVISO_CIERRE
        ? { texto: textos.cierraEn(estado.diasParaCierre), clase: "is-urgente" }
        : { texto: textos.abiertoHasta(formatearFechaCorta(estado.fin, language)), clase: "is-abierto" };
    case "proximo":
      return { texto: textos.abreEl(formatearFechaCorta(estado.inicio, language)), clase: "is-proximo" };
    case "cerrado":
      return { texto: textos.plazoCerrado, clase: "is-cerrado" };
    case "sinPlazo":
      return { texto: textos.sinPlazo, clase: "is-abierto" };
  }
}

interface FichaTramiteProps {
  tramite: Tramite;
  hoy: Date;
}

/** Ficha de un trámite: nombre, para qué sirve, etiqueta de plazo (texto con color de refuerzo) y documentos que llevar. */
export function FichaTramite({ tramite, hoy }: FichaTramiteProps) {
  const { language } = useAccessibility();
  const textos = TEXTOS_SECRETARIA[language];
  const plazo = etiquetaPlazo(estadoPlazo(tramite, hoy), textos, language);

  return (
    <article className="secre-ficha">
      <div className="secre-ficha-principal">
        <p className={`secre-plazo ${plazo.clase}`}>{plazo.texto}</p>
        <h4 className="secre-ficha-nombre">{tramite.nombre[language]}</h4>
        <p className="secre-ficha-descripcion">{tramite.descripcion[language]}</p>
      </div>
      <div className="secre-ficha-documentos">
        <h5>{textos.queLlevar}</h5>
        <ul>
          {tramite.documentos.map((documento) => (
            <li key={documento.es}>{documento[language]}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
