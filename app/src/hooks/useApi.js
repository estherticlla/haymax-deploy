import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import conTiempoLimite from "../lib/conTiempoLimite";

// Hook de datos asíncronos con estados de carga/error y refetch al recuperar
// el foco (silencioso, para no parpadear al volver de otra pantalla).
export default function useApi(fn) {
  const fnRef = useRef(fn);
  const solicitudActiva = useRef(false);
  const solicitudPendiente = useRef(null);
  const montado = useRef(true);
  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const recargar = useCallback((opts) => {
    const ejecutar = (opciones) => {
      if (solicitudActiva.current) {
        solicitudPendiente.current = opciones || {};
        return;
      }
      const silencioso = !!(opciones && opciones.silencioso);
      setState((s) => ({ data: s.data, loading: s.data == null || !silencioso, error: null }));
      solicitudActiva.current = true;
      conTiempoLimite(Promise.resolve().then(() => fnRef.current()))
        .then((data) => {
          if (montado.current) setState({ data, loading: false, error: null });
        })
        .catch((error) => {
          if (montado.current) {
            setState((s) => ({ data: s.data, loading: false, error }));
          }
        })
        .finally(() => {
          solicitudActiva.current = false;
          const pendiente = solicitudPendiente.current;
          solicitudPendiente.current = null;
          if (montado.current && pendiente) ejecutar(pendiente);
        });
    };
    ejecutar(opts);
  }, []);

  useFocusEffect(
    useCallback(() => {
      recargar({ silencioso: true });
    }, [recargar])
  );

  return { ...state, recargar };
}
