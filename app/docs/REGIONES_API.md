# Regiones y contrato de la API

## Modelo

La app usa `region` con los valores `costa`, `sierra` y `selva`; las etiquetas visibles son Costa, Sierra y Selva. Las cuentas nuevas deben elegir una región. Las recetas pueden tener `region: null` mientras no haya una clasificación aprobada.

Las búsquedas regionales usan `GET /recetas?region=<valor>` y solo devuelven recetas con coincidencia exacta. Las recetas sin región siguen disponibles en las vistas generales sin filtro, pero no se mezclan en una recomendación regional.

## Platos regionales del seed

Solo estos platos tienen clasificación aprobada en el seed:

| Región | Platos |
| --- | --- |
| Costa | Causa limeña de pollo, Ceviche clásico peruano, Sopa seca chinchana, Choritos a la chalaca |
| Sierra | Papa a la huancaína, Patasca, Pachamanca a la olla, Huatia casera |
| Selva | Juane de gallina, Tacacho con cecina, Inchicapi de gallina |

El resto del catálogo y los registros históricos mantienen `region: null` hasta recibir una clasificación aprobada. No se asigna región a partir de un nombre de distrito, ingredientes o una suposición.

## Contrato y despliegue

El backend de Express/PostgreSQL vive en `api/`, pero `app/src/config.js` puede apuntar a otro servicio mediante `EXPO_PUBLIC_API_URL`. Desplegar el backend compatible antes de publicar la app. La app detecta respuestas antiguas que no confirmen la región y muestra un error en vez de aparentar que el cambio se guardó.

Las cuentas nuevas envían `region` en `POST /api/auth/registro`; el perfil usa `PUT /api/auth/perfil` con `{ "region": "costa" }` (o `null` para dejarlo sin región). Las respuestas de autenticación y perfil incluyen `user.region`. Las recetas incluyen `region` y se consultan con `GET /api/recetas?region=costa`.

Durante la convivencia temporal, el backend:

- acepta `region` en registro y perfil, y la incluye en la respuesta del usuario;
- acepta el campo antiguo `distrito` solo para clientes anteriores; no lo convierte a región;
- incluye `region` en recetas y filtra por igualdad exacta cuando recibe `region`;
- conserva el filtro antiguo solo para solicitudes de clientes anteriores.

La app nueva solo envía, guarda y presenta `region`. Una cuenta antigua recibe `region: null` y debe elegirla desde el perfil o el filtro de recomendaciones. El valor histórico se conserva en la base de datos y no se devuelve como región. Las recetas históricas permanecen sin región hasta una asignación aprobada.

## Retiro de compatibilidad

No retirar la compatibilidad mientras haya clientes antiguos activos. Antes de retirarla, revisar métricas o registros del servicio para confirmar que ya no llegan solicitudes con el campo o filtro antiguo durante el período de soporte acordado, verificar la versión mínima publicada y coordinar un despliegue del backend. La confirmación del retiro y cualquier archivo de datos históricos quedan como una migración posterior; no se eliminan datos en este cambio.
