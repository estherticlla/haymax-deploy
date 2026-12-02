const TIMEOUT_CARGA_MS = 20000;

export default function conTiempoLimite(solicitud) {
  let timeoutId;
  const limite = new Promise((_resolve, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error("La solicitud tardó demasiado. Revisa tu conexión e inténtalo de nuevo.")),
      TIMEOUT_CARGA_MS
    );
  });
  return Promise.race([solicitud, limite]).finally(() => clearTimeout(timeoutId));
}
