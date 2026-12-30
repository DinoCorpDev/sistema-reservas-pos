# Registro de decisiones

Decisiones que el documento de requerimientos no cerraba, que lo contradicen o que fija el equipo técnico.
Cada una tiene fecha, quién decidió y qué requerimientos toca. Una decisión no se edita: si cambia, se agrega una nueva que la reemplaza.

## Tomadas con Juan Felipe (6 oct 2026, plan de la Fase 0)

### DEC-001 · Código nuevo; la auditoría de la Fase 0 del documento queda fuera

- **Contexto.** La sección 18 del documento define la Fase 0 como auditoría de Zitas y de un "repositorio externo" (licencia, KEEP/REFACTOR/REPLACE). El prompt maestro manda construir desde cero con un stack fijo.
- **Decisión.** Repositorio nuevo con el stack del prompt maestro. Zitas sigue en su propio repositorio y se conecta al Core solo por API (RF-E01…RF-E20). No se audita el repositorio externo; su licencia no aplica porque no se usa su código.
- **Toca.** Sección 18 (Fase 0), sección 20 (decisión "qué base de código manda": **cerrada, base nueva**).

### DEC-002 · MySQL de Laragon para desarrollo local; Docker Compose para CI y piloto

- **Contexto.** El equipo de desarrollo (Windows 10 Home) no tiene Docker ni WSL; sí MySQL 8.0.30 en Laragon.
- **Decisión.** En local, las bases `pos_cloud` y `pos_hub` viven en el MySQL de Laragon (`DATABASE_URL`, `HUB_DATABASE_URL`). `docker-compose.yml` define `mysql-cloud` (3306) y `mysql-hub` (3307) para quien tenga Docker, para el CI y para el piloto. Cambiar de uno a otro es solo cambiar `.env`.
- **Toca.** PA-12 (nada acoplado a un proveedor), RNF-13.

### DEC-003 · Pago online (TWINT/tarjeta en QR y web) como adaptador stub en el MVP

- **Contexto.** El documento marca DEBE el pago online (RF-D01, RF-E09, puerta de la Fase 5). El prompt maestro dice que en el MVP solo hay `cash` y `external-terminal`, con `online` como stub.
- **Decisión.** El adaptador `online` existe con su interfaz completa, pero sin proveedor real. RF-E09 y la parte online de RF-D01 quedan "DEBE · diferido por decisión" en la trazabilidad. Se retoma en la Fase 5, cuando se elija el proveedor (sección 20: wallee, Worldline u otro).
- **Toca.** RF-D01, RF-E09, RF-D25 (recibo de pedido pagado online), Flujo 2, puerta de la Fase 5.

### DEC-004 · Valores por defecto de la sección 20, configurables por sede

| Tema                              | Valor por defecto                                        | Dónde se cambia                                                              |
| --------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Región del piloto                 | Zúrich; idioma de sede y de cocina **DE**; soporte en ES | `locations.default_language`, `kitchen_language`                             |
| Descuento que pide PIN de gerente | > 20 %                                                   | `settings.managerApproval.discountAboveBp` (2000)                            |
| Anular un ítem ya enviado         | Pide PIN de gerente                                      | `settings.managerApproval.voidSentItem`                                      |
| Bloqueo de mesa reservada         | 15 min antes                                             | `settings.reservations.blockMinutesBefore`                                   |
| No-show                           | A los 20 min                                             | `settings.reservations.noShowAfterMinutes`                                   |
| Alerta de demora en cocina        | 12 min (cada estación puede tener el suyo)               | `settings.kitchen.alertAfterMinutes`, `kitchen_stations.alert_after_minutes` |
| Pagos en el MVP                   | `cash` y `external-terminal`; `online` stub (DEC-003)    | Adaptadores                                                                  |
| Hosting                           | Sin proveedor acoplado; todo corre con Docker Compose    | —                                                                            |
| Nombre en la UI                   | "Sistema Reservas POS" (marca blanca después)            | —                                                                            |

Los valores viven en `@pos/core` (`DEFAULT_LOCATION_SETTINGS`) y se guardan por sede en `locations.settings`.

## Decisiones técnicas de la Fase 0

### DEC-005 · UUID v7 guardados como `BINARY(16)`

UUID v7 generados en el dispositivo (PA-10). En MySQL se guardan en 16 bytes (no `CHAR(36)`): índices 2-4 veces más chicos y ordenados por tiempo, lo que importa al crecer a 500 sedes (RNF-09). En TypeScript siempre son strings; la conversión la hace el tipo `uuid` de `packages/db/src/columns.ts`. En SQL a mano se usa `BIN_TO_UUID(id)` / `UUID_TO_BIN(?)`.

### DEC-006 · Estados como `varchar` validados en el dominio, no `ENUM` de MySQL

Agregar un estado a un `ENUM` exige un `ALTER TABLE` que rompe a los terminales con versiones anteriores (RNF-17). Los valores válidos son uniones de TypeScript y esquemas Zod en `@pos/core`.

### DEC-007 · Claves foráneas solo en configuración y datos maestros

Las tablas de configuración y del catálogo tienen FK. Las tablas operativas que se crean sin conexión y se sincronizan (órdenes, ítems, pagos, tickets…) **no** tienen FK duras: la sincronización puede llegar fuera de orden entre terminales. Su integridad la valida el dominio al aplicar cada operación. Un test de invariantes vigila ambas reglas.

### DEC-008 · Datos de referencia como constantes del Core

Los 14 alérgenos, las claves de permiso, los nombres de eventos (sección 16), los canales y los estados son constantes en `@pos/core`. Las tablas puente (`product_allergens`, `role_permissions`) guardan la clave. Las **tasas y reglas de MWST no** son constantes: son datos con vigencia en la base (RN-02, RF-B13).

### DEC-009 · Nombre del cliente en el recibo desde CHF 400 inclusive

RF-D22 dice "cuando el total supera CHF 400"; RN-08 dice "para totales de CHF 400 o más". Se aplica RN-08 (≥ 400): las reglas de negocio mandan sobre la redacción del RF y es el criterio más conservador. Configurable en `settings.receipts.customerNameFromRappen` (40000).

### DEC-010 · TypeScript 5.9 y ESLint 9 fijados

TypeScript 7 (compilador nativo) y ESLint 10 ya existen, pero `typescript-eslint` solo soporta TypeScript < 6.1 y `eslint-config-next` 15 solo ESLint ≤ 9. Next.js se queda en 15.5 por decisión de stack. Se revisa al subir de versión mayor de Next.

### DEC-011 · Cursos numerados

Curso 0 = bebidas (salen de inmediato), 1 = entradas, 2 = platos fuertes, 3 = postres. Configurable por producto (`products.default_course`) y por ítem al tomar el pedido (RF-B11). _Podría_ volverse una tabla de cursos con nombre por sede si un piloto lo pide.

### DEC-012 · Cerveza sin alcohol como bebida sin alcohol en el seed

En el restaurante demo, la cerveza sin alcohol (≤ 0,5 % vol.) usa la categoría fiscal `non_alcoholic_beverage`, con tasa reducida para llevar. **Debe validarlo la fiduciaria del piloto** antes de usarlo con un cliente real; es un dato del catálogo, no del código.

### DEC-013 · Todo el entorno de desarrollo vive en el disco D: (reemplaza la parte local de DEC-002)

- **Contexto.** El disco C: del equipo de desarrollo tiene menos de 0,5 GB libres. La descarga de Chromium para Playwright falló por falta de espacio, y Laragon guarda los datos de MySQL en `C:\laragon\data`. Juan pidió que todo se haga en D: (6 oct 2026).
- **Decisión.** MySQL local se levanta con `pnpm mysql:start` (`scripts/dev-mysql.ps1`): usa los binarios de Laragon solo para leerlos, pero datos, configuración y logs van en `.data/mysql` dentro del repo, en `127.0.0.1:3310`, para no chocar con Laragon. Los navegadores de Playwright van en `.cache/ms-playwright` (`PLAYWRIGHT_BROWSERS_PATH` en `.env`; `pnpm e2e:install`). El store de pnpm ya está en `D:\.pnpm-store`. `.data/` y `.cache/` están en `.gitignore`. Las bases de prueba que se habían creado en el MySQL de Laragon (en C:) se borraron.
- **Toca.** DEC-002, `.env.example`, `CLAUDE.md`.

## Decisiones de la Fase 1 (Core)

### DEC-014 · API v1 con Hono + zod-openapi, en una capa de aplicación propia

- `packages/api` contiene los **casos de uso** (services) y la API REST v1. La API se escribe con Hono y `@hono/zod-openapi`: valida con Zod y genera OpenAPI 3.1 en `/api/v1/openapi.json`, con la documentación en `/api/v1/docs`.
- Next.js la monta en `apps/web/src/app/api/v1/[[...route]]` y el hub podrá montar las mismas rutas (PA-01, PA-02).
- El backoffice (Server Actions) llama **los mismos casos de uso** con el mismo actor y los mismos permisos que la API (RNF-10).
- Los errores tienen siempre la forma `{ error: { code, message, details } }`. Un recurso de otra organización responde 404, nunca 403.
- Los esquemas Zod de entrada viven en `@pos/core`. Nunca se llama `.openapi()` sobre ellos, porque Zod 4 fija los métodos por instancia.

### DEC-015 · El PIN solo identifica al usuario (HMAC por organización) y se verifica con argon2id

- RF-A06 pide que el usuario "solo se identifique". Por eso el POS no muestra lista de nombres: `users.pin_lookup = HMAC-SHA256(organizations.pin_key, PIN)` encuentra al usuario en O(1) y, con un índice único, garantiza que el PIN no se repita dentro de la organización. Después se verifica el hash argon2id.
- El terminal emparejado recibe `pin_key` y los hashes para desbloquear sin internet (`GET /terminals/offline-credentials`). Un PIN de 4-6 dígitos no resiste fuerza bruta si alguien obtiene esos datos; la protección real es tener el dispositivo y el bloqueo por intentos.
- El bloqueo (RNF-10) se cuenta por terminal con eventos de auditoría (`terminal.pin_failed` desde el último éxito, `terminal.unlocked` o `approval.granted`, dentro de `pinLockMinutes`). Vive en la base, así que funciona con varias instancias. Cada intento bloquea la fila del terminal (`FOR UPDATE`) para que los intentos simultáneos no salten el límite. Los campos `users.failed_pin_attempts` y `users.locked_until` ya no se usan y se pueden eliminar más adelante.
- La aprobación de un gerente es un token de un solo uso, válido 60 s y ligado a una acción concreta. Su control de uso único vive en memoria y pasa a un almacén compartido en la Fase 6.

### DEC-016 · Redondeo de la MWST por línea, mitad hacia arriba

- El impuesto de cada línea se extrae y se redondea al rappen (`round(bruto × tasa / (100 % + tasa))`, mitad hacia arriba, simétrico en negativos) y queda congelado en la línea (RN-04). El recibo y los reportes suman las líneas por tasa, así que el recibo siempre coincide con lo guardado.
- La diferencia frente a calcular el impuesto sobre el total de cada tasa es de, como máximo, unos pocos rappen por recibo. **Una fiduciaria suiza debe validar este criterio antes del piloto** (riesgo de la sección 20).

### DEC-017 · El alta de restaurantes la hace soporte; no hay registro público

- Lo hace la consola `/support`, con el staff de DINOLABS en `platform_staff` (Flujo 7). Se crean la organización, la sede, la plantilla suiza de roles y MWST y la cuenta del dueño, con una contraseña temporal que se muestra una sola vez y se cambia en el primer acceso.
- Soporte entra a una organización solo con un permiso del dueño, con vencimiento, y cada acción queda auditada con el staff que la hizo (RF-A10).

### DEC-018 · Lo que necesita el hub pasa a las Fases 2 y 3

- La impresión de prueba (RF-F17) necesita llegar a la impresora en la LAN, y eso lo hace el hub (Fase 3). En la Fase 1 queda la configuración de impresoras.
- La propagación de cambios a los terminales en menos de 1 minuto (RF-F23) se cumple con la sincronización de la Fase 2. El outbox ya registra los eventos que la alimentarán.

### DEC-019 · next-intl sin plugin y Auth.js v5 beta

- La interfaz se traduce con next-intl y el idioma no va en la URL: sale de la preferencia del usuario, de una cookie antes de iniciar sesión o del navegador. El alemán es el catálogo base: si falta una clave en otro idioma, se muestra en alemán.
- El plugin de next-intl carga `@swc/core`, cuyo binario nativo escribe una caché en C: (DEC-013). Por eso el alias `next-intl/config` se configura a mano en `next.config.ts`.
- Auth.js v5 sigue en beta (`5.0.0-beta.32`, fijado). Las sesiones son JWT; el cambio de sede u organización se vuelve a validar contra la base en el callback y nunca se confía en lo que manda el cliente.

### DEC-020 · La consola de soporte está en español por defecto

- El prompt maestro (§7) fija la interfaz de soporte en ES. El staff de DINOLABS no tiene idioma guardado (`platform_staff` no lo tiene): su sesión usa el idioma que elija en el selector (cookie) y, si no eligió ninguno, español. La página de inicio de sesión, antes de saber quién entra, sigue al navegador.

## Decisiones de la Fase 2 (POS y órdenes offline)

### DEC-021 · El motor de órdenes es un registro de operaciones con plegado determinista

- Cada acción del POS es una **operación inmutable** (UUID v7, que es también la clave de idempotencia) con un payload congelado: IDs nuevos, precios y MWST ya calculados, mesero de la propina. El estado de las órdenes se obtiene **plegando** las operaciones en orden canónico `(hlc, id)` con el mismo reductor puro de `@pos/core` en el dispositivo, en el hub y en la nube. Así los tres llegan al mismo resultado aunque las operaciones lleguen en distinto orden.
- El estado se guarda por ítem; `orderId` es un atributo del ítem, que cambian transferir, unir y dividir. Un reloj lógico híbrido (HLC) conserva la causalidad entre dispositivos.
- Las reglas completas de conflicto, numeración y niveles están en `docs/SYNC.md`.

### DEC-022 · Numeración de órdenes con autoridad y prefijo de respaldo

- Solo la autoridad de la sede (el hub si la sede tiene uno; si no, la nube) asigna números sin prefijo (`0042`). Una terminal que no la alcanza usa su prefijo (`K1-0007`) y su propio contador (RN-16).
- El día de negocio empieza a la hora configurada por la sede (`businessDayStartsAt`, por defecto 04:00): un servicio que pasa de medianoche sigue en el mismo día.

### DEC-023 · El PIN y las aprobaciones del POS se verifican en el dispositivo

- El POS verifica el PIN y la aprobación del gerente siempre en el dispositivo, con o sin conexión: un solo camino de código. El argon2id corre en un Web Worker (hash-wasm).
- El dispositivo no recibe el `pin_lookup` completo, que con `pin_key` permitiría probar todos los PIN en un segundo; recibe solo un **bucket de 4 bits** del HMAC para elegir los candidatos que verifica con argon2id. El bloqueo por intentos se cuenta en la terminal y se registra en la auditoría con operaciones `terminal.pin_failed` y `terminal.unlocked`.
- El servidor vuelve a validar los permisos del aprobador al plegar. Si no los tenía, la operación se aplica igual (ya ocurrió en la sala) y queda como conflicto para el gerente. Los endpoints `/terminals/unlock` y `/terminals/approve` (DEC-015) siguen para otros clientes de la API.

### DEC-024 · Un recibo por pago, congelado en el dispositivo

- Cada pago genera su recibo (RN-09). El contenido se arma y congela en el dispositivo en el momento de cobrar, porque es lo que se imprimió, y el servidor lo guarda tal cual (con su hash).
- Número: `<prefijo de la terminal>-<AAMMDD>-<contador de la terminal>`, único sin coordinación. Una reimpresión dice "KOPIE" con la hora; el número de copia lo asigna el servidor.
- El recibo de un pago parcial se sostiene solo: el monto se reparte por tasa según el bruto de la orden (mayor resto) y la MWST se extrae por tasa. Un pago único usa las sumas de las líneas (DEC-016). **La fiduciaria debe validar este criterio junto con DEC-016.**

### DEC-025 · Dividir, transferir y unir

- Dividir por ítems o por asiento crea una **orden hija** (`split_from_order_id`) que se paga aparte. Dividir en partes iguales no crea órdenes: son pagos con etiqueta (`split_label`, "1/3") sobre la misma orden.
- Transferir ítems, unir órdenes y dividir solo se permiten si la orden de origen no tiene pagos, porque un pago no se mueve (RN-14). Si dos terminales sin conexión lo violan, queda como conflicto.

### DEC-026 · Los turnos llegan con la caja (Fase 4)

- La apertura y el cierre de turno, el arqueo y la regla RN-19 ("no se cobra en efectivo sin turno abierto") se construyen en la Fase 4, junto con el resto de la caja. En la Fase 2 los pagos se registran sin turno (`shift_id` nulo) y RNF-02 queda parcial hasta entonces.

### DEC-027 · En la Fase 2 el recibo se imprime con el navegador

- Decidido con Juan. El recibo se muestra en pantalla y se imprime con el diálogo del navegador en formato de 80 mm. En la Fase 3 el hub imprime recibos y comandas por ESC/POS con el mismo contenido congelado.

### DEC-028 · El hub de la Fase 2: guarda, reenvía, numera y avisa

- El hub guarda las operaciones de la sede en `pos_hub`, las reenvía a la nube con las mismas claves de idempotencia, es la autoridad de numeración y avisa por WebSocket a las terminales. No mantiene proyección de órdenes en la Fase 2.
- Cada dispositivo guarda toda operación que conoce hasta que la nube la confirma y la reenvía al nodo que alcance. Si el hub muere, nada se pierde y no hace falta replicar entre hubs.
- La PWA vive en HTTPS y el navegador bloquea las conexiones sin cifrar hacia la red local. En producción cada hub tendrá un nombre DNS público que apunta a su IP de la LAN, con un certificado emitido por la nube (ACME DNS-01), automatizado en la Fase 6. Hasta entonces el hub corre en `localhost`. **Juan debe validarlo con hardware real**: routers con protección contra DNS rebinding y el permiso de red local de Chrome.

## Decisiones de la Fase 3 (Cocina, 7 oct 2026)

### DEC-029 · El estado de cocina es por ítem y por estación

- La cocina escribe sus propias operaciones (`kitchen.start`, `kitchen.ready`, `kitchen.recall`, `kitchen.reprint`) en el mismo registro que el POS. Un ítem avanza **en cada estación** por separado. Por ejemplo, un menú que va a cocina y a postres solo está listo cuando ambas terminaron. Su `prepStatus` se deriva de esas estaciones hasta que se sirve o se anula.
- **El ticket es (envío, estación).** `items.send` (versión 2 de las operaciones) congela el ID y el idioma de cocina de cada ticket. Una operación de la versión 1 sigue valiendo: va a todas las estaciones del ítem, sin ID de ticket. El estado del ticket no se guarda: se deriva de sus ítems. Así un ticket no puede cambiar si no lo cambia una operación, y eso es lo que comprueba la puerta de la fase.
- **Carreras entre cocina y sala.** Si la sala sirve o anula algo que la cocina marca después, no es un conflicto: la marca no tiene efecto. Solo es conflicto una operación de cocina sobre un ítem no enviado o sobre una estación que no le corresponde.
- **Permisos.** Mover tickets requiere `kitchen.operate`. Servir acepta `order.create` o `kitchen.operate`, porque la cocina también puede marcar servido (RF-C22).

### DEC-030 · El KDS es otro cliente del registro de operaciones

- `/kds` es una app cliente igual que `/pos`: pliega las operaciones de la sede con el mismo Core y escribe las suyas.
- **Runtime compartido** en `apps/web/src/device`: base local, motor, sincronización, PIN y textos. Cada app tiene su propia base IndexedDB (`sistema-reservas-pos` y `sistema-reservas-kds`), así que en un mismo navegador son dos dispositivos.
- **Un código en la app equivocada no se pierde.** Si se ingresa en el POS un código de KDS (o al revés), la vinculación pasa a la app correcta.
- **Desbloqueo.** El KDS se desbloquea una vez con el PIN de una persona con permiso de cocina (`kitchen.operate`) y no se bloquea solo; cada marca queda con su usuario. El PIN de alguien sin ese permiso (un mesero) se rechaza con un aviso.
- **Toda estación necesita salida.** Una estación activa sin KDS ni impresora deja sus comandas invisibles. La lista de verificación del montaje lo marca (`station_output`, RF-A11) y la lista de estaciones lo señala.
- **Conexión.** En la LAN funciona a través del hub (RF-C27). Sin hub funciona a través de la nube, con la consulta cada 2 s.

### DEC-031 · Solo el hub imprime; en la Fase 3, ESC/POS por TCP 9100

- **Origen de los trabajos.** Los trabajos se derivan de las operaciones (envío, anulación después de enviar, reimpresión, recibo, cajón).
  - Cada uno tiene una clave idempotente, así que una operación repetida o un reinicio del hub no imprimen dos veces.
  - Una operación más vieja que `settings.printing.maxDelayMinutes` (por defecto 15) queda `expired` y no se imprime. El cajón tiene un límite de 1 minuto.
  - Si los ítems de un envío todavía no llegaron, el trabajo espera; nunca imprime a medias.
- **Protocolo.** **Decidido con Juan:** en la Fase 3 solo ESC/POS por TCP 9100, que cubre las Epson TM y las Star en modo ESC/POS. Epson ePOS y Star CloudPRNT entran en la Fase 6, detrás de la misma interfaz, cuando se elija el hardware y se pueda probar con impresoras reales.
- **Sin hub:** el recibo se imprime con el navegador (DEC-027) y no hay comandas impresas; el KDS sigue funcionando a través de la nube.
- **Copias.** Una copia la imprime el hub solo si el POS lo pidió (`receipt.reprint` con `hubPrint`), para que no salga dos veces.

### DEC-032 · Prueba de impresión y estado de las impresoras

- La prueba se pide en el backoffice (`printers.test_requested_at`) y llega al hub con la configuración. El hub la imprime e informa el resultado con `POST /sync/printer-status`.
- El estado de cada impresora vive en `printer_status`, fuera de `configVersion`, para que una impresora que falla no haga descargar la configuración a todas las terminales.
- Las terminales se enteran por WebSocket (`printer.status`) y avisan en pantalla.

### DEC-033 · Estación sin nadie: sus comandas van al reemplazo (pedido de Juan, _Podría_)

No está en el documento: extiende RF-C21. Juan lo pidió después de que unos postres y una carne no aparecieran en cocina.

- **Configuración, sin código.** Cada estación tiene «Si no hay nadie, enviar a…» (`kitchen_stations.fallback_station_id`): otra estación activa de la sede, o ninguna. No puede apuntar a sí misma. Una estación que sirve de reemplazo no se puede borrar. En la demo, Bar y Patisserie → Küche.
- **«Hay alguien» significa** que una tablet KDS de la estación se vio en los últimos 45 s y está desbloqueada con el PIN de una persona. Cuentan todas las KDS activas configuradas para la estación, vinculadas o no: una tablet configurada pero apagada es «no hay nadie».
- **Presencia.** El KDS la dice en cada pull (encabezados `x-presence` y `x-presence-user`) y no baja su ritmo de 2 s aunque quede en segundo plano. Cada nodo la guarda en `terminal_presence`, fuera de `configVersion`. El pull la devuelve a todas las terminales, y el hub y la nube se la pasan (`POST /sync/presence`, solo el hub y solo sus terminales).
- **Decide la caja al enviar** (`routeSend()` en `@pos/core/kitchen/routing.ts`):

  | Estación                                             | Destino     |
  | ---------------------------------------------------- | ----------- |
  | Inactiva                                             | Reemplazo   |
  | Con tablets, alguien desbloqueado hace menos de 45 s | La estación |
  | Con tablets, presencia fresca y nadie desbloqueado   | Reemplazo   |
  | Con tablets y sin presencia fresca (caja sin red)    | La estación |
  | Sin tablets, con impresora activa                    | La estación |
  | Sin tablets ni impresora                             | Reemplazo   |
  - Un solo salto: el reemplazo recibe aunque tampoco haya nadie. Sin reemplazo, todo queda como antes.
  - Sin conexión no se adivina: la caja descarta la presencia y envía a la estación propia.

- **Confirmación (pedido de Juan).** Si la estación está activa pero nadie inició sesión en su tablet, la caja pregunta antes de enviar: «No hay nadie en Bar… ¿Seguro? Se enviará a Küche». Si el mesero cancela, no sale nada. Antes de pulsar Enviar ya se ve el aviso en el pedido, y después un mensaje dice qué se fue a otra estación.
- **Queda congelado** (DEC-021). Cada ticket de `items.send` lleva `replaces: [estaciones]`, con valor por defecto `[]`, así que las operaciones ya guardadas no cambian. El reductor asigna a ese ticket los ítems de las estaciones que reemplaza.
- **En cocina** el ítem muestra su origen («für Bar») en el KDS y en la comanda impresa.
- **Lista de verificación.** Una estación sin pantalla ni impresora deja de ser un problema (`station_output`) si tiene un reemplazo activo.

### DEC-034 · Globitos de «listo» y pantalla de Barra y Para llevar (pedido de Juan, _Podría_)

No está en el documento: mejora RF-C17, RF-C19 y RF-C23. Juan lo pidió después de probar la caja: el aviso de cocina se pierde en unos segundos y Barra y Para llevar abrían pedidos con un toque suelto.

- **Globito en el encabezado.** Mesas, Barra y Para llevar muestran cuántos de **sus** pedidos (los del mesero desbloqueado) tienen algo listo para entregar: `readyToServe()` en `@pos/core/tables/ready.ts`.
  - «Listo» es lo mismo que la mesa verde del mapa (`orderTableState`).
  - En Mesas se cuentan mesas: una mesa con dos pedidos cuenta una vez. En Barra y Para llevar se cuentan pedidos.
  - Desaparece cuando se sirve o se entrega. El aviso emergente sigue igual.
- **Barra y Para llevar abren una pantalla**, no un pedido.
  - La pantalla muestra los pedidos abiertos de ese tipo, de todos los meseros (en la barra se atiende lo de todos), primero los listos.
  - Un cuadro grande «+ Neue Bestellung» abre uno nuevo y se bloquea mientras abre, para que un doble toque no cree dos.
  - Se sigue cumpliendo RNF-22: Barra → + → producto.
- **Avisos.** Un toque en cualquier parte de un aviso lo cierra; ya no hay una X pequeña a la que apuntar. Vale para la caja, el KDS y el backoffice (`@pos/ui/toaster`).
- **Decidido con Juan:** los pedidos vacíos no se descartan solos ni se pregunta por ellos. El editor del salón queda para más adelante.

### DEC-035 · Un dispositivo desactivado se bloquea hasta un código nuevo (corrección de RF-A06 y RF-A12)

Juan desactivó una caja en el backoffice: la caja siguió funcionando y solo mostró «Sin conexión». Al reactivarla, nada cambió. El servidor ya rechazaba su token (`401`), pero la caja lo tomaba como falta de red.

- **La nube decide.** Un `401` de la nube al token del dispositivo significa «desvinculado».
  - La caja o el KDS guarda `revoked` en su base local, cierra la sesión y deja de sincronizar.
  - Muestra «Dispositivo desvinculado» con el campo del código de vinculación, también tras recargar.
- **Un hub no decide.** Puede tardar unos segundos en conocer un dispositivo recién vinculado, así que su `401` solo hace que el dispositivo pregunte a la nube y vuelva a probar ese hub en el siguiente latido (5 s).
- **Sin red no se puede saber.** El dispositivo sigue trabajando (RNF-02) y se bloquea en cuanto la nube responde.
- **Nada se pierde.**
  - Las operaciones sin enviar quedan en el dispositivo y salen al vincularlo de nuevo a la misma sede.
  - Un código de otra sede se rechaza mientras queden pendientes. Sin pendientes, se borran los datos locales de la sede anterior.
- **Reactivar da el código.** En el backoffice, «Activar» genera el código nuevo y lo muestra de inmediato, porque desactivar anuló el anterior.
- **Vale para todos los dispositivos vinculados** (pedido de Juan).
  - La caja, el handheld y el KDS comparten el runtime `apps/web/src/device`.
  - El **hub**, cuando la nube rechaza su token:
    - olvida el token;
    - deja de atender a las terminales y de imprimir;
    - solo responde `/health` hasta reiniciarlo con `HUB_PAIRING_CODE=<código nuevo>`.
  - Las terminales pasan solas a la nube con todo lo que no estaba confirmado.

### DEC-036 · Los meseros trabajan desde su propio teléfono («Podría», amplía RF-A06 y RF-A12)

El cliente quiere que los meseros usen **su propio teléfono** en vez de handhelds del restaurante. El documento no lo prevé: los aparatos se crean a mano en el backoffice y cualquier PIN de la sede abre cualquiera. Decidido con Juan:

- **Vincular sin trabajo del gerente.**
  - La **caja** (terminal `pos`) muestra «Vincular teléfono» con un **QR** que abre `/pos?phone=<código>`. El backoffice también da el código.
  - El código dura **5 minutos** y sirve para **varios teléfonos**, pero cada uno pide el **PIN del mesero**. Con 5 PIN errados el código muere.
  - Solo un usuario con **rol de mesero** puede vincular su teléfono.
- **El teléfono es del mesero.**
  - Hay un tipo de terminal nuevo, `phone`, que nunca se crea a mano. Se crea una fila por mesero y sede la primera vez que vincula, guardando su dueño en `terminals.user_id`, y se reutiliza en cada turno.
  - Su prefijo para numerar sin conexión se asigna solo: `T1`, `T2`… (RN-16).
  - Si vincula otro teléfono, el anterior deja de funcionar.
  - Solo se abre con el PIN de su dueño.
  - Guarda únicamente las huellas de PIN de su dueño y de quienes autorizan (RN-15), no las de todo el personal.
- **Cerrar sesión desvincula en el acto, sin vencimiento automático.**
  - El botón de apagar envía primero todo a la nube. Si algo no llegó, se niega y pide conectarse al Wi-Fi del local, para que un pedido o un cobro no se vaya en el bolsillo.
  - Con todo enviado, el teléfono anula su token (`POST /terminals/logout`) y borra sus datos.
- **El gerente** ve en «Dispositivos» quién tiene cada teléfono y desde cuándo. Si un teléfono viene vinculado de un día anterior, se resalta.
  - **Desvincular** anula el token sin desactivar. El teléfono borra sus datos solo si no tiene pendientes.
  - **Desactivar** impide que ese mesero vuelva a vincular su teléfono.
- **Límite conocido:** sin internet, un teléfono que cargó la app desde la nube no alcanza al hub hasta que el hub tenga HTTPS (SYNC §11.5, Fase 6). Mientras tanto toma pedidos y cobra, pero sus pedidos llegan a cocina al volver la conexión. Para probar con teléfonos reales hace falta HTTPS.

### DEC-037 · Alergias en la mesa, avisadas en cada comanda («Podría», amplía RF-C20 y RF-B05)

Juan pidió poder anotar en el pedido que un comensal es alérgico a algo, aunque lo que pida no lo lleve, para que la cocina evite la **contaminación cruzada**. El documento solo prevé los alérgenos de cada plato (RF-B05, RF-C20).

- **Qué se anota:**
  - va en el pedido (`orders.allergies`, JSON);
  - se marca cualquiera de los 14 alérgenos y/o un texto libre de hasta 200 caracteres («kiwi», «asiento 2: fresa»);
  - se escribe con `order.update`; el último cambio gana y `null` lo quita.
- **Nunca se pierde:**
  - al dividir la cuenta, la parte nueva hereda las alergias;
  - al unir pedidos, se suman.
- **Cocina:**
  - el KDS muestra una franja roja en **cada ticket** del pedido («ALLERGIE AM TISCH … Kreuzkontamination vermeiden»), en el idioma de la estación;
  - lo lee del pedido en vivo, así que una alergia anotada tarde aparece al instante.
- **Papel:**
  - toda comanda impresa del pedido la lleva arriba, entre líneas de `*`;
  - si se anota **después** de enviar, el hub imprime un **aviso de alergia** por estación con impresora, con clave `allergy:<op>:<estación>`, sin duplicados.
- **Caja:**
  - botón «Alergias» en el pedido, a un toque, y franja roja mientras haya alergia;
  - escudo rojo en la mesa del salón;
  - aviso naranja, que **no bloquea**, al agregar un producto que contenga o pueda contener un alérgeno marcado.
- **Límite:** el aviso al agregar depende de que la carta tenga sus alérgenos cargados. La de Lalín todavía no los tiene; la franja en cocina funciona igual.

## Decisiones de la Fase 4 (Caja y reportes, 13 oct 2026)

### DEC-038 · Caja: quién cobra en efectivo, turnos sin conexión y un Z que sale del dinero

Juan pidió que el modo de cobro se elija en el backoffice. Las demás reglas resuelven lo que el documento no dice sobre turnos sin conexión y cierres.

- **Modo de cobro en efectivo** (`settings.shiftMode`, «Bargeld kassieren»):
  - `terminal` (por defecto): solo la caja. El turno es de la POS o el handheld; el teléfono del mesero no cobra efectivo, pero sí tarjeta y TWINT.
  - `cashier`: cada mesero con su cartera. El turno es de la persona, en cualquier dispositivo.
  - `mixed`: los dos a la vez. POS y handheld usan el turno de la caja; el teléfono, la cartera del mesero.
  - Lo decide `shiftOwnerFor()` de `@pos/core`. El rol de mesero puede abrir y cerrar su turno por defecto (migración 0009).
- **Turnos como operaciones** (versión 3 del esquema): `shift.open`, `cash.movement` y `shift.close`.
  - Funcionan **sin conexión** (RNF-02) y se pliegan con el mismo reductor que las órdenes.
  - Un pago o una devolución nombran su turno y su día de negocio.
  - El efectivo sin turno abierto se rechaza en la pantalla; si igual ocurre, queda como conflicto `cash_without_shift`.
  - Las reglas nunca rechazan, marcan conflictos: segundo turno abierto del mismo dueño (`shift_already_open`, RN-19), dinero en un turno cerrado, ajeno o desconocido, y un cierre cuyo esperado no coincide con lo que la nube sabe (`shift_count_mismatch`).
  - El cierre **congela** el esperado y el informe tal como los vio y firmó el cajero, como el recibo en DEC-024.
- **Día de negocio:** se congela al abrir el turno. Todo el dinero de ese turno cuenta en ese Z, aunque pase la medianoche o las 04:00. Un turno de otro día que sigue abierto avisa y bloquea su Z.
- **El Z sale del dinero**, no de las órdenes:
  - ventas, medios de pago y MWST se calculan con los pagos y los recibos del día, menos las devoluciones (el MWST de una devolución se reparte sobre el recibo que devuelve);
  - por eso cuadra al rappen con lo cobrado y con el reporte de MWST;
  - de las órdenes salen solo los descuentos, las anulaciones y la cuenta de órdenes.
- **Bloqueos del cierre** (RF-D19, RN-20): turnos abiertos de ese día o antes, órdenes del día **con saldo pendiente** y un día anterior sin Z (solo cuando ya existe algún Z). Una orden pagada cuyos ítems nadie marcó servidos no bloquea.
- **Conciliación** (RF-D11): cada medio cobrado con terminal externo se compara con el total del terminal; una diferencia exige motivo.
- **Correcciones** (RF-D17, RN-21): el Z nunca se edita (trigger). El dinero de un día ya cerrado que llega después se aplica igual, queda como conflicto `day_closed` y aparece como corrección de ese Z, nunca dentro de él.
- **Devoluciones en efectivo:** se redondean a 0,05 como el cobro y la diferencia queda como redondeo de la devolución (RN-06). Decidido con Juan; falta la validación de la fiduciaria.
- **Impresión:** el hub abre el cajón al abrir turno, en cada movimiento y en cada devolución en efectivo, e imprime el informe de turno congelado. El Z lo imprime el navegador, porque es un dato de la nube.

### DEC-039 · Quién atiende cada mesa: abierto o asignado, y pasar una mesa con PIN («Podría», amplía RF-C02 y RF-C03)

Juan preguntó qué pasa si el mesero de una mesa no está y la mesa llama a otro. El documento no lo dice. Se configura por sede en el backoffice («Zuständigkeit für Tische», `settings.tableOwnership`):

- **Abierto (por defecto):** cualquier mesero toma pedidos, envía y cobra en cualquier mesa, para que el cliente no espere.
  - La mesa sigue siendo de quien la abrió: su nombre en el mapa y su propina.
  - Cada línea guarda quién la agregó, y el mesero de la mesa recibe un aviso: «Lea agregó 2 productos a tu mesa 1».
- **Asignado:** en una mesa ajena, el mesero ve el pedido en solo lectura con el botón «Tomar la mesa».
  - Trabajan en cualquier mesa quienes tienen el permiso nuevo `order.any_table`, que por defecto tienen caja, gerencia y admin.
  - Los pedidos de barra y para llevar se comparten siempre.
  - Si igual ocurre (por ejemplo, sin conexión), se aplica y queda el conflicto `not_table_owner`.
- **Pasar una mesa a otro mesero**, por ejemplo en el cambio de turno: en los dos modos pide el permiso nuevo `order.reassign`, que por defecto solo tienen gerencia y admin. En la práctica pide el **PIN de un gerente o del administrador**. Queda en la auditoría (`order.waiter_changed`, con quién la autorizó), y desde ese momento la mesa y su propina son del nuevo mesero.
- Los roles existentes reciben los permisos con la migración 0012. Se pueden ajustar por rol en el backoffice.

### DEC-040 · Una persona, un dispositivo a la vez; los errores de acceso en un modal («Podría», amplía RF-A06 y RNF-10)

Juan pidió que la misma persona no pueda tener sesión en dos dispositivos, y que los errores de PIN y de vinculación salgan en un modal.

- **Presencia de todos los dispositivos.** En cada sincronización, cada dispositivo dice si hay alguien dentro y quién: cada 2 s en uso y cada 30 s en una pestaña oculta. Antes solo lo hacían las pantallas de cocina (DEC-033). El hub y la nube se lo pasan, y cada dispositivo recibe la lista con el nombre de cada uno.
- **Al entrar con el PIN:**
  - el dispositivo pide la presencia más fresca (hasta 1,5 s);
  - si esa persona está dentro de **otro** dispositivo visto en los últimos 90 s, no la deja entrar y muestra en un modal dónde está: «Luca Rossi ya tiene la sesión abierta en “Handheld 1”»;
  - al bloquear con el candado, el dispositivo lo informa enseguida, así la persona puede entrar en otro al instante;
  - si el dispositivo se apagó sin bloquear, su sesión vence a los 90 s como máximo.
- **Sin conexión no se sabe nada y el PIN abre.** El restaurante nunca se detiene por la red. Es una regla de uso, no de seguridad del dinero: cada operación sigue llevando su persona.
- **Ajuste por sede**, «Eine Person nur auf einem Gerät gleichzeitig» (`security.oneDevicePerPerson`), activado por defecto. Las pruebas automáticas lo apagan, salvo la que lo verifica.
- **Errores en un modal.** PIN incorrecto, bloqueo por intentos, teléfono de otro mesero, sin permiso de cocina, otro dispositivo y los errores de vinculación salen en un modal con «OK» que vuelve al teclado.

## DEC-041 · Un dispositivo vinculado no se le quita a otro aparato

Antes, un código nuevo vinculaba el dispositivo en el aparato nuevo y el anterior quedaba desvinculado sin aviso. Juan pidió que no se pueda vincular otro aparato mientras el dispositivo esté ocupado, que salga una alerta y que se vuelva al menú inicial.

- **Kasse, Handheld y Küche** tienen un solo espacio cada una. Mientras están vinculadas:
  - el backoffice no genera códigos para ellas (409 `already_paired`);
  - un código que haya quedado de antes se rechaza igual.
- **En el aparato nuevo** sale la alerta «Keine freien Plätze» con el nombre del dispositivo y qué hacer. El botón lleva al menú inicial (`/`), donde se elige Kasse, Küche o Backoffice.
- **Para liberar el espacio** hay dos caminos:
  - «Entkoppeln» en el backoffice (Geräte), nuevo para estos dispositivos;
  - el botón de desvincular en la propia Kasse.

  Después se genera el código y se vincula el aparato nuevo. Las órdenes y los recibos se conservan.

- **Para más aparatos** se crea un dispositivo nuevo en el backoffice.
- **El hub y los teléfonos de meseros siguen igual:**
  - el hub lo instala un administrador, y reinstalarlo lo vuelve a vincular;
  - el teléfono de un mesero lo reemplaza su nuevo teléfono (DEC-036).

## DEC-042 · La pantalla de cocina pregunta la estación antes del PIN; el menú inicial en varios idiomas

Juan pidió que sea a prueba de errores: al tocar «Küche» el sistema pregunta qué estación (Küche, Bar, Patisserie…), y el PIN se ingresa ya sabiendo dónde se trabaja. También pidió el menú inicial en varios idiomas, porque el producto va para cualquier país.

- **Los dos modos.** En el backoffice (Geräte), cada pantalla de cocina:
  - se fija a una estación: va directo al PIN, con el nombre de la estación en grande;
  - o queda en «Beim Anmelden wählen»: antes del PIN muestra las estaciones activas con botones grandes, y el PIN muestra en grande la estación elegida, con la opción de cambiarla.
- **Al bloquear,** la pantalla vuelve a preguntar la estación para la persona siguiente.
- **Quién entra:** cualquiera con el permiso de cocina (`kitchen.operate`) entra a cualquier estación. Por defecto lo tienen el rol de cocina, el gerente y el admin. Un mesero sigue rechazado. Juan prefirió no atar personas a estaciones.
- **El ruteo sigue a la pantalla.**
  - Cada sincronización informa la estación elegida (`x-presence-station`, columna `terminal_presence.station_id`), y el hub la pasa a la nube.
  - La caja manda cada categoría a la estación que alguien eligió: bebidas al Bar, postres a Patisserie, comidas a Küche.
  - Una estación que nadie eligió va a su reemplazo, como en DEC-033.
- **La lista de verificación (RF-A11):** una pantalla que elige al entrar cuenta como salida para todas las estaciones.
- **Menú inicial en 5 idiomas** (DE, FR, IT, EN, ES), con selector:
  - arranca en el idioma del navegador;
  - la elección queda en la cookie `NEXT_LOCALE`, que también usan el login del backoffice y las pantallas de vinculación de la caja y la cocina.
  - Sumar otro idioma es agregar su carpeta en `apps/web/messages` y su código en `UI_LOCALES`.
- **Demo:** se agrega «KDS Allgemein» (D4), que pregunta la estación. Las tres pantallas fijas siguen igual.

## DEC-043 · Los reportes salen de las tablas proyectadas, con la regla del Z

Esta decisión reemplaza el comentario del módulo `reports` («alimentado por eventos»). Va con el plan aprobado de la Fase 4 (4b).

- **El dinero sale de la misma fuente que el Z** (DEC-038). Esto vale para las ventas, el MWST, el CSV contable y las propinas:
  - se toman los pagos completados de los días de negocio del período y las devoluciones de esos días;
  - cada uno lleva el MWST de su recibo.

  Así, un período de días enteros da exactamente la suma de sus Z. El cálculo de MWST lo comparten los dos (`netTaxes`) y las pruebas lo verifican al rappen.

- **Las ventas por categoría y producto** salen de las líneas de las órdenes **cerradas** del período. Una línea no tiene pago propio, así que no pueden coincidir siempre con el Z:
  - quedan afuera las devoluciones, los pagos parciales y las órdenes pagadas otro día;
  - el reporte muestra esa diferencia en vez de esconderla.
- **El tablero del dueño** (RF-F10) va en la portada del backoffice para quien tiene `report.view`. Se actualiza cada 30 s y está pensado para el celular.
- **Formatos:**
  - **CSV:** separador `;`, UTF-8 con BOM para Excel en Suiza, montos en CHF con dos decimales y encabezados en el idioma de quien exporta. Por la API, `/api/v1/reports/accounting.csv` lleva encabezados fijos en inglés.
  - **JSON:** recibos, cierres y auditoría, tal como se guardaron.
  - **PDF:** se saca desde la impresión del navegador; al imprimir se ocultan el menú y la barra superior.
  - No se agregó ninguna dependencia nueva.
- **Límites:**
  - un reporte cubre como máximo 366 días;
  - la exportación de auditoría trae como máximo 20 000 eventos por archivo.
- **Permisos:** se usan los que ya existían, `report.view` y `audit.view`; no se agregó ninguno.

## DEC-044 · Sin Zitas: el POS no se integra con Zitas

Juan lo decidió con su jefe (15 oct 2026): el producto no incluye nada de Zitas.

- **Qué queda diferido** (⏸ en TRAZABILIDAD), con su motivo:
  - las reservas vinculadas a mesas, el check-in y los walk-ins (RF-E01…E03), y su reporte (RF-F09);
  - las confirmaciones y los avisos por WhatsApp (RF-E04, E13, E19);
  - Zita IA (RF-E20).

  Las tablas y los estados de reservas que ya existen en el Core se quedan, pero no se usan. Nada se borra.

- **Qué sigue igual:**
  - la API v1 documentada (RF-F14): cualquier sistema externo se puede conectar por ella;
  - los clientes, su consentimiento y su historial dentro del Core (RF-E14…E17).
- **La Fase 5 queda sin Zitas:**
  - menú QR por mesa (RF-E06…E08, E10);
  - takeaway en mostrador con número (RF-E12) y por web (RF-E11).

  El pago online del QR sigue diferido (DEC-003).

- **Si un cliente quiere reservas más adelante,** se decide de nuevo: reservas propias del POS, o una integración por la API.
- **Adenda (Fase 6):** también quedan ⏸ los dos requisitos de la Fase 5 que dependían de las reservas: vincular la mesa con la reserva (RF-C04) y el bloqueo de mesa antes de la reserva con no-show (RN-22). Los ajustes de RN-22 siguen en `settings` (DEC-004), sin uso.

## DEC-045 · Fase 6: piloto con hosting neutral, alertas por correo, planes con cobro manual y modo práctica

Juan lo decidió el 15 oct 2026 al aprobar el plan de la Fase 6. La Fase 5 (QR y takeaway) va después del piloto.

- **Hosting neutral (RNF-10, RNF-13, RNF-17).**
  - La nube corre con Docker Compose en cualquier Linux (`deploy/`): Caddy con HTTPS automático, dos contenedores web, `worker` (outbox, monitor, archivo legal y certificados de los hubs), MySQL 8.4 con binlog y `backup`.
  - `deploy.sh` reinicia `web-1` y `web-2` de a uno. Las migraciones y la API solo agregan, así que las terminales viejas siguen funcionando.
  - Lo que vivía en memoria y rompería con dos instancias (las aprobaciones de un solo uso, DEC-015) pasó a la base (`approval_uses`).
  - El proveedor suizo, el bucket S3 y el dominio se eligen después. Nada depende de ellos.
- **Respaldos (RNF-14, RNF-15, RF-F13).** restic cifrado cada hora hacia S3 en Suiza (48 horarios, 30 diarios, 12 mensuales). El archivo legal mensual por sede va con la etiqueta `legal`, sin vencimiento. Un test de restauración mensual compara los recibos y los Z con producción.
- **Alertas a soporte por correo (RNF-16, RNF-01).**
  - La función pura `healthIssues()` decide los problemas: hub sin señal 5 min, impresora con error, conflictos, outbox atrasado, respaldos y test de restauración.
  - El `monitor` manda un correo al abrirse cada problema y otro al resolverse.
  - `/support/status` muestra el estado en vivo.
  - La caída del servidor completo la detecta un chequeo externo de uptime (`docs/OPERACIONES.md`).
- **Logs JSON (RNF-18):** con organización, sede, terminal, usuario y `requestId`, sin secretos, en archivos diarios que se borran a los 90 días.
- **Versión y latido (RNF-17):** cada aparato informa su versión (`x-app-version`). La nube guarda `lastSeenAt` como máximo una vez por minuto, también para el hub.
- **Planes y add-ons con cobro manual.**
  - `plans`, `plan_addons` y `plan_prices` (por país y moneda) son datos; `subscriptions` y `subscription_addons` van por organización.
  - **Los límites se aplican en los casos de uso** y responden 409 con su motivo (`plan_limit`, `plan_feature`, `subscription_suspended`): crear o activar aparatos según su tipo y los módulos del plan, códigos de teléfono, usuarios, claves de API, y la propiedad de mesas restringida.
  - **Lo legal nunca se bloquea:** vender, cobrar, imprimir recibos, cerrar el Z y exportar.
  - `past_due` muestra un aviso en el backoffice y en la caja; `suspended` además frena el crecimiento.
  - Las organizaciones anteriores quedaron en Pro (migración 0019).
  - DINOLABS edita el catálogo y las suscripciones en `/support`; el dueño ve «Mi plan».
- **Perfil del negocio en el alta.**
  - **Café:** plan Café, venta en mostrador (`pos.serviceStyle = counter`, sin plano de mesas en la lista de verificación) y un rol «Team» que vende, cobra, abre turnos y opera cocina, sin reportes, cierre Z ni autorizaciones.
  - **Restaurante:** plan Restaurante y servicio a la mesa.
- **Modo práctica (RF-F22).**
  - Es otra organización (`is_training`, `training_of_id`) copiada de la real: sedes, plano, estaciones, carta, MWST, roles y personal con los mismos PIN (misma `pin_key`).
  - Los ID se remapean, también dentro de JSON. Sin correo ni contraseña, sin vinculaciones, con QR nuevos y con las impresoras apagadas.
  - Sus aparatos se vinculan desde el backoffice real, muestran la franja naranja y sus recibos dicen «ÜBUNG — KEIN GÜLTIGER BELEG». No alerta ni cuenta en los planes.
  - Una copia nueva retira la anterior (soft delete) y desvincula sus aparatos.
- **PWA:** `/pos` y `/kds` se instalan cada una con su manifiesto e íconos («Kasse», «Küche»). Una app nativa no hace falta para el piloto.
- **Manuales y runbook (RNF-21, RNF-20).** `/help/{de,es}/{rol}` tiene los manuales cortos, imprimibles y disponibles sin conexión. `docs/OPERACIONES.md` es el runbook de soporte. El modelo de soporte del piloto queda por definir con Juan.
- **Hub en el local.**
  - Docker Compose con su MySQL e `install-hub.sh` para un mini PC Linux.
  - **HTTPS del hub (DEC-028):** la nube publica `h-<id>.<zona>` → IP de la LAN y emite el certificado por ACME DNS-01 (Let's Encrypt). El hub manda solo un CSR, porque su clave privada nunca sale del equipo. El hub sirve HTTPS en 4443 y la sede recibe esa dirección como primer hub.
  - El DNS va detrás de un adaptador; el primero es Cloudflare. Sin `HUB_DNS_ZONE`, el hub sigue en HTTP.
  - Se valida con el router y las tablets reales (protección contra DNS rebinding).
- **Lo que queda pendiente de Juan y su socio:** el hosting y el almacenamiento en Suiza, el dominio y la zona DNS de los hubs, la lista de hardware, el modelo de soporte, los precios reales de los planes y la validación de la fiduciaria.

## DEC-046 · El español es idioma de contenido, no solo de soporte

Juan lo pidió (15 oct 2026): el sistema debe servir fuera de Suiza. El documento solo traía DE, FR, IT y EN para la carta, los recibos y la cocina, y ES únicamente en la interfaz.

- `CONTENT_LANGUAGES` pasa a ser DE, FR, IT, EN y **ES**: idioma principal de la organización, de la sede y de la cocina, traducciones de la carta, recibos, comandas e informe de turno.
- La interfaz usa los mismos cinco idiomas.
- **Sigue siendo suizo** (pendiente, se decide con el primer cliente fuera de Suiza): el código postal de 4 dígitos, el cantón, la UID CHE, el CHF, la zona horaria y las tasas MWST de la plantilla.

## DEC-047 · Suiza y Colombia: el país de la sede decide moneda, impuesto y documento fiscal

Juan lo pidió para mostrar el sistema a clientes en Colombia (15 oct 2026).

- **Al crear un restaurante se elige el país.** El país fija para la sede la moneda (CHF o COP), la zona horaria, el formato del código postal (4 dígitos en Suiza; 6 en Colombia, opcional), el cantón (solo en Suiza) y el documento fiscal: UID con su dígito de control, o **NIT con el dígito de verificación de la DIAN**. Las mismas reglas se aplican al editar la sede.
- **Impuesto en Colombia:** al crear el restaurante se elige el régimen.
  - Impuesto al consumo (INC) 8 %, para la mayoría de restaurantes, cafés y bares.
  - IVA 19 %, para franquicias.
  - No responsable, 0 %.

  Es una sola tasa para todo lo que se vende (en el local, para llevar y a domicilio). Como siempre, es un dato con vigencia en `tax_rates`. Los precios incluyen el impuesto y el sistema lo extrae. El nombre del impuesto que sale en el recibo («INC», «IVA») está en `settings.tax.label`.

- **Dinero:**
  - Se guarda en enteros en la unidad menor (centavos para COP), así la aritmética no cambia.
  - En pesos se muestra `$ 15.000`; los centavos solo aparecen si los hay.
  - El efectivo se redondea a **$50**, la moneda más pequeña. La diferencia se registra como redondeo, igual que en RN-06.
  - El conteo de caja y los billetes rápidos usan las denominaciones colombianas.
- **Umbral del nombre del cliente en el recibo:** $1.000.000 por defecto en Colombia, editable por sede. En Suiza sigue en CHF 400 (RN-08).
- **Recibos:**
  - Llevan su moneda; un recibo sin moneda es CHF, así los recibos suizos conservan su contenido y su hash.
  - Se corrigió de paso que la UID suiza salía con el sufijo dos veces («MWST MWST»).
- **Demo:** «Café Demo Bogotá» (`pnpm --filter @pos/api demo:colombia`), con carta en español y precios en pesos.
- **Pendiente:**
  - facturación electrónica DIAN;
  - medios de pago locales (Nequi, Daviplata);
  - los periodos de declaración de Colombia en los reportes;
  - las sedes en dos países dentro de una misma organización.

## DEC-048 · El producto se llama «Zitas POS»

Juan le puso nombre al producto (18 nov 2026). Reemplaza al «Sistema Reservas POS» provisional (DEC-004) en la interfaz, los manifiestos de las apps instalables, la documentación de la API y la cuenta de 2FA. Lo interno (paquetes, repositorio y bases locales de los aparatos) conserva su nombre, así los aparatos vinculados no pierden nada. Es solo el nombre: no cambia DEC-044 (sin integración con la app Zitas de reservas).

## DEC-049 · La identidad visual de Zitas en el POS

Sale del brandbook de Zitas V3.0 (`D:\Paginas dinolabs\Diseños zitas`). Juan pidió que la marca se notara, no solo en los detalles.

- **Colores** (tokens en `packages/ui/src/styles/globals.css`):
  - **Acciones principales en Zitas Teal** `#20B8BD`, con texto Deep Intelligence (contraste 7,9:1; con texto blanco no sería legible). El texto en teal sobre blanco usa un teal más oscuro, `brand-strong`.
  - **Superficies oscuras de marca en Deep Intelligence** `#0B0F19`: el menú lateral del backoffice, la barra de la caja, la de la cocina, la de soporte, la portada del inicio y el fondo de los logins. Llevan el logo en negativo, lo activo en teal y el «punto» grande como recurso gráfico.
  - **Fondo** con el tinte teal suave del brandbook (`#F1F7F8`), con tarjetas blancas; Soft Ice para lo secundario.
- **Tipografías:** Inter para la interfaz y **Chakra Petch** para la marca y los títulos de página. Las sirve el propio build, así que funcionan sin conexión.
- **Logo:** el símbolo Z con el punto y el wordmark «zitas» se dibujan en vector (`components/brand/zitas-logo.tsx`), en positivo y en negativo. Los PNG del brandbook son pequeños y vienen con estilo sticker. «POS» va al lado del logo como nombre del producto.
- **Íconos de las apps:** la caja usa la Z blanca sobre Deep Intelligence y la cocina la Z oscura sobre blanco.
- **Lo que no cambia:** los colores de estado de mesas y comandas, los avisos, el botón verde de cobrar, la franja naranja del modo práctica y los objetivos táctiles de 44 px. Son lenguaje de trabajo, no decoración.
- **Modo claro y oscuro:** cada pantalla tiene un botón de apariencia (Claro, Oscuro o Automático, que sigue al dispositivo). La elección se guarda en cada dispositivo (`localStorage`, clave `zitas-theme`): la caja junto a la ventana y la pantalla de cocina en un rincón oscuro eligen cada una la suya. Se aplica antes de pintar la página, así que no hay parpadeo. El oscuro usa Deep Intelligence de fondo con tarjetas `#131A28` y el mismo teal. El ticket impreso y los códigos QR siguen en blanco.

## DEC-050 · El gerente tiene todos los permisos

Juan lo pidió (18 nov 2026): el gerente maneja el restaurante como el dueño y necesita usar todos los módulos.

- El rol «Gerencia» recibe, como «Administrador», todos los permisos de `PERMISSIONS`. Antes le faltaban carta, precios, impuestos, sede, personal, anonimizar clientes y dar acceso a soporte.
- La migración 0022 se los agrega a los gerentes de las organizaciones existentes. Si un dueño había quitado a propósito alguno de esos permisos, se respeta.
- El dueño todavía puede limitar al gerente desde el backoffice, en «Personal» → roles.
- Siguen protegidas las reglas que no dependen del rol: no se puede desactivar al único administrador, y las acciones sobre los umbrales de la sede siguen pidiendo la autorización con PIN.

## DEC-051 · Inventario por receta

Juan lo pidió (20 nov 2026): saber cuánta materia prima queda, que cada plato vendido descuente lo que gasta y que avise cuando algo baja de un nivel que él elige. El documento lo deja para después del piloto (línea 388: «Inventario por receta y costo por plato»), así que se adelanta como _Podría_ y sin el costo por plato.

- **Materias primas** (`ingredients`): de la organización, con unidad fija (`g`, `ml` o `unit`) y un nivel de alerta opcional. Las cantidades son enteros en la unidad base (gramos, ml, piezas), igual que el dinero en rappen. En pantalla se ven en kg y l desde 1000.
- **Recetas** (`recipe_lines`): cuánto gasta una unidad de un producto, de una variante o de una opción de modificador. Una variante con receta propia reemplaza la del producto; los modificadores se suman, por la cantidad elegida.
- **Movimientos a mano** (`stock_movements`, append-only con triggers): compra, merma, ajuste y conteo. El conteo guarda la diferencia contra el stock calculado en ese momento.
- **Consumo de las ventas** (`stock_consumptions`): una proyección más, escrita en `sync/push` junto a la de órdenes y en la misma transacción. Se calcula con `stockUsage()` de `@pos/core` sobre el fold completo y se escribe por (ítem, materia prima), así que repetir un push no cambia nada y una operación que llega tarde corrige el resultado.
  - Venta: el ítem salió de `pending` (enviado a cocina o servido directo en la barra).
  - Devuelto: anulado antes de empezar a prepararse; no resta.
  - Merma: anulado ya en preparación, o con motivo «error de cocina» o «calidad» (las estaciones con solo impresora nunca dicen «preparando»).
  - La receta se congela con la primera fila del ítem: cambiar una receta no reescribe lo vendido.
- **Stock** = movimientos − ventas − merma, por sede. **Por agotarse** = stock en el nivel de alerta o por debajo: sale en rojo en Inventario y como tarjeta en el Resumen.
- **Sin conexión:** la caja vende igual que siempre; el descuento ocurre en la nube cuando llegan las operaciones. El hub y los dispositivos no cambian.
- Permiso nuevo `inventory.manage` (administrador y gerente; la migración 0025 se lo da a los existentes). Eventos `inventory.movement_recorded` e `inventory.recipe_changed`.
- **Para después:** costo por plato y margen (precio en las compras), avisos por correo o WhatsApp, «agotado» automático en la caja cuando una materia prima llega a 0, y nivel de alerta distinto por sede.
- **La receta vive en el plato (2026-11-23):** «Productos» pasa a llamarse **Carta**, y la ficha de cada plato tiene la pestaña **Receta**:
  - Ahí se crea una materia prima que falta, se ve el stock de cada una y cuántas porciones alcanzan.
  - La lista de la Carta muestra «Con receta», «Sin receta» o «Sin stock», y tiene el filtro «Solo sin receta».
  - Inventario explica los tres pasos y muestra «Se usa en» por materia prima, con «Registrar compra» para cualquiera de ellas.
  - Recetas deja el menú lateral y queda como pestaña de Inventario, donde siguen las recetas de las opciones.
  - Sin cambios en la API ni en la base: usa `listRecipes` y `replaceRecipe`.

## DEC-052 · La base también puede ser MariaDB

Juan lo pidió (22 nov 2026): la demo en línea corre en Vercel con la base de un hosting compartido (Hostinger), que es MariaDB 11.8 y no MySQL 8 (DEC-002). Se preguntó una vez si cambiar a MySQL 8 y Juan eligió adaptar.

- MySQL 8 sigue siendo la base de referencia: Docker Compose, CI, tests de integración y el despliegue en Suiza no cambian. MariaDB (10.6 o más nueva) se soporta además, con tres ajustes que en MySQL no cambian nada:
  - **JSON:** MariaDB guarda el JSON como LONGTEXT y mysql2 lo entrega como texto. El pool pide el JSON siempre como texto (`jsonStrings`) y la columna `json()` de `packages/db/src/columns.ts` lo convierte. Toda columna JSON nueva usa esa, nunca la de `drizzle-orm/mysql-core`. El SQL del esquema es el mismo: no hay migración nueva.
  - **`UUID_TO_BIN`:** no existe en MariaDB y la usan las migraciones 0009 y 0012. Solo en MariaDB, `migrateDatabase()` crea antes una función guardada equivalente (`UNHEX(REPLACE(uuid, '-', ''))`, igual que MySQL sin `swap_flag`). Las migraciones aplicadas no se editan.
  - **Conexiones inactivas:** el hosting compartido cierra una conexión inactiva a los 20 s. Cada conexión sube su `wait_timeout` a 5 minutos como mínimo, por encima de los 60 s en que el pool suelta las suyas.
- Los triggers append-only funcionan igual en MariaDB.
- **Probado a mano en MariaDB:** migraciones, siembra, triggers, backoffice, vinculación de una caja, venta con tarjeta, recibo y reportes. Los tests de integración siguen en MySQL: necesitan crear bases y el hosting compartido no lo permite.
- El repositorio es público: una base accesible desde internet se siembra con `SEED_ADMIN_PASSWORD` y `SEED_SUPPORT_PASSWORD` propios, nunca con las contraseñas de desarrollo.
- El hosting compartido permite 75 conexiones por usuario. Alcanza para la demo; el hosting del piloto sigue siendo la decisión abierta de abajo.

## DEC-053 · Sistema visual del backoffice sobre la marca de Zitas

Juan lo pidió (23 nov 2026): la interfaz se veía «a puro HTML». Quería que se viera profesional, con más diseño en los detalles, más íconos y que fuera fácil de entender. La marca de DEC-049 no cambia; cambia el oficio con que se aplica. Primera fase: base visual, marco del backoffice, login, Resumen, Productos, Personal y Dispositivos. La caja, la cocina y el resto del backoffice vienen después.

- **Profundidad sin gris:** bordes de 1 px con alfa y sombras teñidas (`shadow-card`, `shadow-raised`, en `packages/ui/src/styles/globals.css`). El botón principal lleva un brillo teal (`--glow`). Las cabeceras de tablas y tarjetas usan `bg-surface-2`. El fondo de página tiene una luz teal muy suave arriba (`bg-atmosphere`).
- **Tipografía de trabajo:** etiquetas de sección y cabeceras de tabla en versalitas con tracking (`eyebrow`); cifras con `tabular-nums`. El título de cada página sigue en Chakra Petch.
- **Componentes nuevos de `@pos/ui`:**
  - `StatCard` para los KPI, con ícono y tendencia;
  - `EmptyState` para toda lista vacía: ícono, qué va ahí y el botón para crear el primero;
  - `Avatar` con iniciales;
  - `ActionGroup` para las acciones de una fila;
  - `IconTile` e `iconTone` en `CardHeader`;
  - `category-tone` para los colores de categoría.
- **`PageHeader`** acepta `icon` (el mismo del menú) y `eyebrow` (la sección). El menú lateral se agrupa en cinco secciones con título.
- **Colores de categoría sin migración:** ocho tonos suaves de la paleta de apoyo del brandbook. El tono sale de la posición de la categoría en la carta (o de su id), así que no hay columna nueva ni que elegir nada.
- **«86» pasa a «Disponibilidad»:** la jerga de cocina no se entendía. La columna de Productos dice «Disponible / Agotado» con un punto de color y abre el mismo menú. La regla (RF-B09, RN-17) no cambia.
- **Movimiento:** solo CSS, como máximo 200 ms, sin animaciones en bucle. El contenido entra una vez (`animate-enter`) y nada se mueve con `prefers-reduced-motion`. No se usan shaders ni scroll suave: el DINOLABS Vault los reserva para webs, no para paneles.
- **Claro por defecto, con las dos opciones a la vista** (Juan, 23 nov 2026: «no sé si ese color oscuro funcione; deja las dos opciones»):
  - Sin una elección guardada, la app es clara. Antes seguía al dispositivo.
  - El backoffice y los logins tienen un selector visible de sol y luna (`ThemeToggle`). El modo «Automático» sigue en el menú de la caja y la cocina, y se guarda como cualquier otra elección.
  - El menú lateral del backoffice es blanco en modo claro y Deep Intelligence en oscuro. Desde la fase 2 las barras de la caja y de la cocina siguen la misma regla. Solo el panel de marca de los logins queda siempre oscuro.
- **En todo el backoffice:**
  - Cada página dice en qué sección está: `PageHeader` recibe `nav` y toma el ícono y la sección del menú (`components/backoffice/nav-items.ts`).
  - Los avisos llevan el ícono de su tipo.
  - Las listas vacías usan `EmptyState`.
  - No hay `loading.tsx`: con él, Next precarga cada página del menú (unas 15 por vista), y eso multiplica las consultas y las conexiones a la base.
  - Diálogos, menús y selects tienen esquinas más grandes, sombra teñida y una entrada corta.
- **Fase 2, caja y cocina** (Juan, 23 nov 2026):
  - **Barra superior:** la navegación es una píldora segmentada. Por debajo de 1536 px va en su propia fila, para no partirse.
  - **Mesas:** cada mesa muestra un ícono por estado (`TABLE_STATE_ICONS`), la etiqueta legible y los comensales y minutos en chips.
  - **Productos:** llevan una franja del color de su categoría (`solidByIndex`, el mismo orden de la carta que en el backoffice).
  - **Ticket, cobro y recibo:** el ticket vacío usa `EmptyState`, los métodos de pago son baldosas grandes, el cambio va en verde y el recibo abre con un check de pagado.
  - **PIN y vinculación:** son una tarjeta central con los puntos del PIN en teal.
  - **Comandas:** cabecera con el ícono del canal, chip de minutos (rojo con la alerta de siempre), barra de ítems listos y un punto por estado.
  - **Modo oscuro:** los colores de estado tienen variantes `dark:` y son los mismos tonos de siempre.
- **Lo que no cambia:** los colores de estado de mesas, ítems y pagos, el botón verde de cobrar, la franja de práctica y los objetivos de 44 px. Las acciones de fila siguen siendo botones con su nombre, así que los lectores de pantalla y las pruebas e2e las encuentran igual.

## DEC-054 · Fichaje de entrada y salida del personal

RF-A09 (_Podría_, post-piloto) se adelanta a pedido de Juan (23 nov 2026): saber cuánto trabaja cada persona.

- **Entrada con el PIN, salida con un botón.** Después del PIN, una barra pregunta «¿Empiezas tu turno?» con [Empezar turno] y [Solo una consulta]. No es un diálogo modal: no tapa la sala y se puede trabajar sin contestar. «Terminar mi turno» en la barra superior pide confirmación, marca la salida y bloquea. Igual en la cocina (KDS). No pregunta en una caja de práctica.
- **Son operaciones de sincronización** (`staff.clock_in`, `staff.clock_out`, versión 4), así que funcionan sin conexión (PA-03). La persona y la hora salen del sobre; el id de la entrada se crea en el dispositivo.
  - El dispositivo sabe quién tiene la entrada abierta por su pliegue (`FoldState.timeEntries`), también la de otro dispositivo de la sede.
  - Una entrada abierta más de 16 horas cuenta como salida olvidada (`MAX_OPEN_HOURS`): no se toma como trabajo y la caja vuelve a preguntar.
  - El dispositivo borra estas operaciones a las 36 horas, como las demás (`prune`).
- **Nube.** `time_entries` (operacional) se llena por `timeEntryId`. El orden no importa, una operación repetida no cambia nada y nunca hay conflicto. Auditoría `staff.clocked_in` / `staff.clocked_out` y eventos con el mismo nombre (catálogo de eventos: 40).
- **Backoffice «Arbeitszeit / Horario»** (permiso nuevo `time.manage`, administrador y gerente; migración 0027):
  - Por período: horas por persona, cada entrada con su estado (trabajando, completa, falta la salida, falta la entrada) y lo que hay que completar.
  - El día de trabajo es el día de negocio (DEC-022): un turno que pasa la medianoche queda en su día.
  - **Corregir** cambia las horas con un motivo obligatorio, guarda quién y cuándo y audita el antes y el después (`staff.time_corrected`). Desde entonces, una operación tardía del dispositivo ya no la cambia. No se borra nada.
  - Exportación CSV para la nómina (horas con dos decimales).
- **API:** `GET /api/v1/time-entries?from&to` y `PUT /api/v1/time-entries/{id}`.
- **Para después:** pausas, horas planificadas contra trabajadas, cálculo L-GAV (horas extra, vacaciones) y entrada manual de un turno sin fichaje.

## DEC-055 · Alta de mesero por QR, aprobada por el gerente

Pedido de Juan (23 nov 2026): registrar a un mesero nuevo tiene que ser muy fácil. Eligió el QR en el teléfono del mesero, con aprobación del gerente (_Podría_, mejora de RF-A04).

- **Invitar.** En Personal, «Invitar mesero» muestra un QR con un código de 8 caracteres (como el de los teléfonos, DEC-036).
  - Vale 60 minutos y sirve para hasta 10 personas: un equipo nuevo se une de una vez.
  - Solo se guarda el hash del código. Hace falta `user.manage` y que el plan admita más personas (DEC-045).
- **Unirse** (`/join?code=…`, pública, sin sesión): nombre, PIN dos veces e idioma.
  - El PIN se guarda desde el principio solo como hash y `pin_lookup` (DEC-015).
  - Un PIN que ya tiene alguien de la organización, o alguien que espera aprobación, se rechaza con «elige otro» y cuenta como intento fallido. A los cinco, el código muere: así nadie averigua PINs probando.
- **Aprobar o rechazar.** En Personal, la tarjeta «Pendientes de aprobar».
  - Aprobar crea el usuario con el rol del código (mesero), la sede del código y el PIN elegido, con la auditoría `user.created` (`source: registration`).
  - Rechazar no borra nada. Antes de la aprobación, el PIN no abre nada.
- **Datos:** `staff_invites` y `staff_registrations` (configuración de la sede; migración 0028). Auditoría `user.invite_issued`, `user.registration_submitted`, `user.registration_approved` y `user.registration_rejected`.
- **API:** `POST /staff-invites`, `POST /staff-registrations` (anónima), `GET /staff-registrations` y `POST /staff-registrations/{id}/approve|reject`.
- **De paso:** el marco de las pantallas de acceso (`AuthShell`) ya no se desborda a lo ancho en un teléfono (también `/login`).
- **Para después:** invitar con otro rol (cocina, caja), aviso al gerente cuando alguien espera y un contador en el menú.

## DEC-056 · Plano de mesas: editor y propuesta desde una foto con IA

Pedido de Juan (23 nov 2026): que las mesas queden en la caja tal cual están en el local, subiendo una foto (_Podría_, mejora de RF-A03 y RF-C01).

- **Editor del plano** («Plano de mesas» en cada zona de Zonas y mesas):
  - Es la misma cuadrícula que dibuja la caja: como mucho 16 × 16 celdas, y una mesa ocupa de 1 a 4 por lado.
  - Las mesas se arrastran con el dedo o el ratón, o se mueven con las flechas (con Mayús cambian de tamaño). Se puede agregar una mesa y cambiarle nombre, plazas y forma.
  - Las mesas superpuestas, fuera de la cuadrícula o con el nombre repetido salen en rojo y no dejan guardar.
  - Si las mesas de una zona nunca tuvieron lugar (todas en 0,0), se ponen en orden para empezar.
- **Guardar** (`saveFloorLayout`, `PUT /areas/{id}/layout`) va en una transacción, con la auditoría `floor.layout_saved`:
  - Las mesas existentes se mueven y las nuevas se crean con su QR.
  - Dos mesas pueden intercambiar nombres en un mismo guardado. Un nombre que ya usa otra zona es un 409 `label_taken`.
  - Una mesa que no viene en el plano se queda donde estaba: borrar sigue siendo una acción aparte.
  - La caja recibe el plano con la configuración (`configVersion`), como cualquier cambio de mesas.
- **Desde una foto** (`readFloorPhoto`, `POST /areas/{id}/floor-photo`):
  - El navegador reduce la foto a 1568 px en JPEG y la manda una vez a Claude (`claude-opus-5-5`, salida estructurada con JSON Schema, esfuerzo alto).
  - Activa el respaldo del servidor ante un rechazo (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`), como pide la guía del modelo.
  - Claude devuelve cajas en porcentaje de la imagen, la forma, el número escrito y las sillas.
  - `planFromPhoto()` de `@pos/core` lo pasa a la cuadrícula: la mesa típica ocupa una celda, se ajusta a 16 × 16, separa las que se tocan y numera las que no tienen nombre o repiten uno de otra zona. Es pura y tiene tests.
  - **La IA solo propone (PA-07).** La propuesta se abre en el editor junto a la foto, y nada se guarda hasta «Crear estas mesas».
  - Una mesa que la IA nombra igual que una existente de la zona es esa mesa, y se mueve. Las existentes que la foto no muestra se conservan, con borde punteado.
- **Datos fuera de Suiza (excepción consciente a RNF-13):** la foto viaja a Anthropic para leerla y **no se guarda** ni en la nube del POS ni en el dispositivo. Muestra el local, no datos de personas.
- **Clave:** `ANTHROPIC_API_KEY` en el servidor (Vercel). Sin ella, el botón de la foto aparece desactivado con la explicación, y el editor funciona igual. Costo estimado: unos céntimos por foto.
- **Pruebas:** la llamada a Claude se reemplaza en los tests (`floor.int.test.ts`); nunca se llama a la IA real.
- **Para después:** la foto de fondo alineada con la cuadrícula, girar el plano y paredes o barras dibujadas.

## DEC-057 · La sala en 3D y el encabezado de la caja en una fila

Juan (24 nov 2026) pidió dos cosas: que la vista de las mesas deje de verse rara (eran tarjetas sueltas sobre una cuadrícula vacía) y algo más interesante, en 3D. También que el encabezado de la caja no se apriete en una tablet.

Al probar la primera versión pidió además: solo mesas cuadradas, más juntas y muy liviana, porque también corre en celular.

- **La sala como una sala** (`components/floor/floor-room.tsx`, compartida por la caja y el editor):
  - piso de madera con borde;
  - mesas **cuadradas** (la forma redonda del dato ya no se dibuja), cada una con su canto, su sombra y las sillas alrededor según sus plazas;
  - en la tapa: el número, el ícono del estado, los comensales y los minutos.
- **Liviana:** se inclina **un solo plano**, el piso, y todo lo que hay encima es 2D plano: no hay una capa 3D por mesa. El canto y la sombra son `box-shadow`. La mesa con la comida lista solo hace un parpadeo de opacidad, que se apaga con «reducir movimiento».
- **Más juntas:** una fila o columna vacía del plano se dibuja como un pasillo de 0,35 celdas (`roomTracks()`). Las mesas guardan su disposición, pero sin huecos grandes.
- **3D o plano:** 32° en tablet y 26° en celular; «Plano» la muestra desde arriba. Cada dispositivo recuerda su elección (`localStorage`).
- **Celular:** la sala también se muestra cuando la celda mide al menos 40 px (cada mesa es un botón de al menos 44 px). Las sillas se ocultan por debajo de 46 px y la leyenda va en una fila que se desliza.
- **Lo que no cambia:**
  - los colores e íconos de estado de las mesas;
  - el botón de cada mesa, con su nombre accesible, `data-testid` y `data-state`;
  - si la sala no cabe, la cuadrícula de tarjetas.
- **Editor del plano:** las mismas mesas cuadradas y sillas, sobre el mismo piso. «Ver en 3D» muestra la sala exactamente como la verá la caja.
- **Encabezado de la caja y la cocina:**
  - El avatar abre el menú de la persona: el turno (empezar o terminar, con su hora), el idioma, el tema y el manual. Un punto verde marca que la persona está en turno.
  - «Bloquear» queda a la vista.
  - Desde 1024 px, navegación y acciones van en una fila. El nombre del local y los textos de conexión solo aparecen en pantallas anchas, y «pendientes» solo cuando hay algo pendiente.

## DEC-058 · La marca del restaurante en sus pantallas

Juan (24 nov 2026) pasó el brandbook de Lalín Tapas y pidió adaptar el sistema a su estilo. Eligió que lo cambie **el sistema del restaurante**: su backoffice, su caja y sus pantallas de cocina, no el resto de Zitas.

- **Configurable sin código (PA-11), no un tema por cliente:** cada organización puede tener su marca en `organizations.appearance` (JSON; `null` = Zitas). Lalín es la primera que la usa (`scripts/brands/lalin-tapas`, `brand:apply`).
- **Qué guarda** (`@pos/core/organization/appearance.ts`):
  - **Cuatro colores:** principal (botones, lo seleccionado), acento (textos destacados), oscuro (barras y tema oscuro) y fondo.
  - **Una pareja de letras:** `zitas` (Chakra Petch + Inter) o `editorial` (Cormorant Garamond + Manrope).
  - **El logo:** una versión para fondo claro y otra para fondo oscuro, como data URL de imagen de hasta 150 KB. No hay almacenamiento de archivos todavía (DEC-045); el logo viaja con la configuración, así que también funciona sin internet.
- **Contraste calculado, no confiado:** `appearanceTokens()` deriva todos los tokens del tema (claro y oscuro) a partir de los cuatro colores con el contraste WCAG:
  - el texto del botón es negro o blanco, según cuál se lea mejor;
  - el acento usado como texto se oscurece (o se aclara) hasta 4,5:1;
  - el fondo del tema oscuro sale del color oscuro.
- **Seguro por construcción:** solo entran colores hex y una lista cerrada de letras, así que el CSS que se arma no puede llevar otra cosa. El logo solo se muestra en `<img>`.
- **Dónde se aplica:**
  - **Backoffice:** el diseño general pinta un `<style>` con la marca y pone el logo en la barra lateral, con «Zitas POS» discreto debajo.
  - **Caja y cocina:** la marca llega con el bootstrap. Se guarda en `localStorage` y se aplica antes del primer pintado, así no aparece primero el teal.
  - **Siempre Zitas:** login, vinculación, soporte y portada.
- **Tokens que seguían el teal a mano** (`--glow`, `--chrome-accent`, `--atmosphere`, `--elevation-raised`) ahora se mezclan desde `--brand`. Las letras pasan por `--font-display` y `--font-ui`. Zitas se ve igual que antes.
- **Página «Marca»** (Configuración, permiso `location.manage`): colores, letras y logo con vista previa en claro y oscuro, y «Volver a Zitas».
  - La auditoría `organization.appearance_changed` guarda colores y letras, y del logo solo su hash y tamaño.
  - Las cajas se refrescan solas porque cambia la versión de configuración.

## DEC-059 · Restaurante pequeño sin hub ni impresora, montado por el dueño solo

Juan lo pidió (8 dic 2026): un restaurante pequeño de Zürich va a usar el POS y nadie puede ir al local. Por ahora sin hub y sin impresoras; el dueño conecta todo solo, sin conocimientos de sistemas.

- **Sin hub ya funcionaba:** las tablets sincronizan directo con la nube, el KDS trabaja contra la nube y el recibo cae al diálogo de impresión del navegador (DEC-027, DEC-031). Sin internet cada tablet sigue vendiendo y cobrando; la cocina recibe lo nuevo al volver la conexión.
- **La impresora de recibos pasa a recomendada:** en la lista de verificación (RF-A11) el punto `receipt_printer` lleva `optional: true`. Se muestra como «Empfohlen» y no frena «Betrieb aktivieren». El 422 de la activación lista solo lo obligatorio. `station_output` sigue siendo obligatorio: sin impresora, cada estación necesita una pantalla de cocina.
- **Vincular por QR:** el código de un aparato (caja, handheld o pantalla de cocina) se muestra con un QR que abre `/pos?pair=<código>` o `/kds?pair=<código>`. La tablet se vincula sola, sin escribir nada, y el código sale de la barra de direcciones. El hub no lleva QR: su código se escribe en el instalador. El código escrito a mano sigue igual.
- **Guía «Erste Schritte»** (`/help/de/setup`, `/help/es/setup`): de la contraseña temporal a abrir el turno, con QR, «Zum Home-Bildschirm», práctica y qué pasa sin impresora o sin internet. Está enlazada desde la lista del «Resumen» mientras la operación no está activa.
- **Servidor:** este cliente usa la instancia en línea (Vercel + base en Hostinger, DEC-052), con su propia organización. Es una **excepción temporal a PA-12** (datos en Suiza), elegida por Juan; el hosting en Suiza sigue abierto abajo.
- **Para después:** impresoras en la nube con Epson Server Direct Print. La impresora consulta la nube por HTTPS y recibe ePOS-Print XML, cuyo `<command>` lleva nuestro ESC/POS tal cual. Su `printjobid` admite 30 caracteres como máximo, así que un UUID no sirve. Star CloudPRNT no acepta ESC/POS (pide StarPRNT o PNG).

## DEC-060 · Todo por internet, sin hub, con la guía «Paso a paso» para quien lo opera

Juan lo pidió (16 dic 2026): el POS pasa a un compañero en Suiza que lo monta y lo opera todo. Ya no se usa hub: todo va por internet, contra la instancia en línea (Vercel + base en Hostinger, DEC-052 y DEC-059).

- **La guía `setup` pasa a ser el paso a paso completo, en una sola página** (`/help/de/setup`, `/help/es/setup`): antes de empezar, entrar, sede, mesas, estaciones, carta, personal, dispositivos, vincular por QR, práctica, activar, abrir el día, servicio, cerrar turno y Z, qué hacer sin internet, números y cambios del día a día. Se llama «Schritt für Schritt» / «Paso a paso». La clave `setup` y su enlace desde la lista del «Resumen» no cambian.
- **Sin hub no hay impresoras de red:** solo el hub imprime (DEC-031). La guía pide dejar vacías «Direcciones de los hubs» y la impresora de cada estación, y no crear aparatos de tipo hub ni impresoras. Cada estación tiene su pantalla de cocina; el recibo sale en pantalla y se imprime con el diálogo del navegador (AirPrint o PDF).
- **Práctica antes de vincular:** las tablets se vinculan primero a la copia de práctica; «Copiar de nuevo» las desvincula y después se vinculan a los aparatos reales, que siguen libres. Así no hace falta desvincular aparatos reales.
- **Manuales de mesero y cocina:** ya no mencionan el estado «Local (hub)» ni la red local, y dicen qué pasa sin internet.
- **Qué significa para RNF-02 (24 h sin internet):** cada tablet sigue vendiendo y cobrando sin conexión, pero la cocina no recibe comandas nuevas y no se puede cerrar el Z ni vincular una tablet hasta que vuelve la conexión. La guía lo cubre con la comanda en persona y el hotspot de un teléfono como plan B. Es el riesgo conocido de operar sin hub.
- **El código del hub se queda** (`apps/hub`, `docs/SYNC.md` §11, `OPERACIONES.md` §8): sigue probado y sirve si un local lo necesita más adelante.
- La excepción a PA-12 (datos fuera de Suiza) de DEC-059 sigue igual.
- **También en la consola de soporte** (`/support/guide`, «Guía» en su menú), porque quien opera también crea los restaurantes: un paso 0, «Crear el restaurante en la consola», con las palabras del asistente «Nuevo restaurante», y después la guía completa, en alemán o español. Ese paso no va en la guía pública (`/help/<lang>/setup`): esa es la que se le envía a la persona propietaria, y la página de la consola la enlaza.
- **Probada de punta a punta (17 dic 2026)** con un restaurante nuevo, como lo haría el compañero: alta desde soporte, configuración, práctica, vinculación por QR, un día con efectivo, tarjeta, barra, una venta sin internet y el Z. Ajustes que dejó la prueba en la guía: el botón se llama «Vincular» / «Koppeln»; la cocina necesita su propia persona con PIN, porque una persona solo tiene sesión en una tablet a la vez; un código que falla se repite con otro; la práctica se vuelve a copiar si cambian la carta o el personal; y la mesa se libera con «Servido» / «Entregado», no solo con el pago (RN-12).
- **Celulares y tablets por igual (Juan, 28 dic 2026).** La guía hablaba solo de tablets, y el POS también se usa en celular. Ahora dice las dos cosas en todos los pasos, en alemán y español, y explica lo que cambia en un celular: los botones van abajo, el pedido tiene dos pestañas y la cocina muestra las comandas en una columna. Probado a 375 px: vincular, mesa, pedido, enviar, cobrar con tarjeta, recibo, pantalla de turno y cocina.
  - **El estado se explica por el color de la nube y el número:** «En línea» y «Pendientes: n» solo se escriben en pantallas de 1280 px o más.
  - **iPhone y iPad: primero guardar la app y después escribir el código dentro de ella.** Una app de la pantalla de inicio no comparte sus datos con Safari, así que vincular con el QR (que abre Safari) y guardarla después dejaría el ícono sin vincular. En Android el QR sigue siendo lo más simple. Falta probarlo en un iPhone real.
  - **El celular propio de un mesero** (DEC-036) queda explicado: necesita el rol «Servicio», se desvincula con «Cerrar sesión», cuenta como un dispositivo del plan y con «Solo en caja» no cobra efectivo.

## DEC-061 · Llave de emergencia para la cuenta de soporte cuando nadie llega a la base

Juan lo pidió (18 dic 2026). En Vercel nadie tiene la `DATABASE_URL` de Hostinger: se guardó como «sensitive» y no se puede leer, ni en el panel ni por la API. Sin ella no se puede correr `staff:add`, así que no había cómo crear una cuenta de soporte nueva.

- **La compilación de la web corre antes `pnpm --filter @pos/db support:bootstrap`.**
  - Sin `SUPPORT_BOOTSTRAP_EMAIL` ni `SUPPORT_BOOTSTRAP_PASSWORD` no hace nada.
  - Con las dos, crea esa cuenta de `/support`, o le pone esa contraseña y la reactiva, igual que `staff:add`. `SUPPORT_BOOTSTRAP_NAME` es el nombre visible, opcional.
- **La contraseña la elige quien pone las variables** (mínimo 12 caracteres) y nunca se imprime. Los espacios y saltos de línea al inicio o al final no cuentan, porque al pegar suelen colarse.
- **Si los datos no sirven, la compilación falla** con un mensaje y no se publica nada: sigue la versión anterior.
- **Turbo declara las tres variables en `build`.** Así las pasa a la tarea (modo estricto), y su hash cambia la clave de caché: un «Redeploy» después de ponerlas compila de verdad. Turbo guarda solo el hash del valor.
- **Uso:** se ponen las variables en Vercel, solo para Production; después «Redeploy», se entra a `/support` y se borran. La cuenta queda. Sirve también para cambiarle la contraseña a una cuenta existente, por ejemplo si la base se sembró sin `SEED_SUPPORT_PASSWORD` (DEC-052).
- `staff:add` y la llave comparten `upsertSupportStaff()` (`packages/db/src/support-staff.ts`, con test de integración). En Docker (Suiza) y en CI esas variables no existen, así que el paso no hace nada.

## DEC-062 · La guía paso a paso, en imágenes

Juan lo pidió (28 dic 2026): quienes recibieron la guía (DEC-060) la entendían, pero querían algo mucho más fácil, con dibujos y capturas de pantalla.

- **Cada paso es una tira de imágenes con una frase corta.** Son los mismos 18 pasos (más el paso 0 de la consola), agrupados en cuatro partes: «Preparar», «Conectar», «Cada día» y «Si algo pasa». El texto completo de DEC-060 no se pierde: queda en «Más detalles», dentro de cada paso.
- **Se ve en los mismos sitios:** `/help/{de,es}/setup` (desde DEC-063, `/help/{de,es}/setup/all`) y la consola (`/support/guide`). Las otras ayudas (mesero, cocina, caja, propietario) siguen en texto.
- **Las capturas salen de las pantallas reales**, en alemán y en español. `pnpm --filter @pos/web guide:shots` crea un restaurante de ejemplo en su propia base (`<db>_guide`), recorre la guía entera, desde crearlo hasta el cierre Z, y guarda cada imagen con la posición exacta de cada botón. **Cuando cambie una pantalla de la guía, se vuelve a correr.**
- **Los números se dibujan encima en la página**, no en la imagen: el `[1]` de la frase y el de la captura son el mismo dato.
- **Los dibujos son SVG propios** (`apps/web/src/help/drawings.tsx`), para lo que una captura no muestra: los aparatos, las personas y el camino de un pedido. Sin servicios externos ni licencias.
- **Los QR de las capturas llevan encima «EJEMPLO»**, para que nadie intente escanear la guía. Los datos son inventados y la base se borra en cada corrida.
- Las imágenes (`apps/web/public/help`) no entran en lo que la caja y la cocina guardan para funcionar sin internet: esta guía se lee con conexión.
- `e2e/help.spec.ts` comprueba, en los dos idiomas, que todas las imágenes cargan y que cada número nombrado está en su captura.

## DEC-063 · La guía, un toque por pantalla

Juan lo pidió (28 dic 2026): el cliente seguía sin entender la guía en imágenes (DEC-062). Tenía los 18 pasos y 74 imágenes en una sola página y mezclaba montar el restaurante con usarlo cada día.

- **`/help/{de,es}/setup` empieza con una pregunta:** «¿Qué quiere hacer?», con tres dibujos: trabajar hoy, tengo un problema y preparar el restaurante (DEC-064 agrega un cuarto). El enlace que ya se compartió es el mismo.
- **Cada recorrido es una sola tarea** (24 en total; 48 desde DEC-064) y cada pantalla, una sola cosa: una frase corta, una imagen de cerca y «Siguiente». Todo queda oscuro menos el botón que hay que tocar, con una mano que lo señala. Tocar ese botón en la imagen también avanza, así que se practica.
- **Cada toque tiene su imagen**, también abrir el menú o tocar «Nueva mesa», que antes solo se decían en el texto.
- **Cada recorrido tiene su propio enlace** (`/help/de/setup/order`): a un mesero se le manda solo el suyo.
- **«Leer en voz alta»** usa la voz del propio aparato, sin servicios externos. Un visto bueno, guardado en el aparato, marca lo ya visto.
- **La guía de DEC-062 no se pierde:** está en `/help/{de,es}/setup/all`, enlazada desde el inicio, y en la consola. Es la que se imprime.
- **Son las mismas capturas:** `guide:shots` toma ahora también los toques que faltaban. Las frases están en `apps/web/src/help/easy-guide.ts`; si nombran algo que la captura no tiene, la página falla y lo detecta `e2e/help.spec.ts`, que recorre todas las pantallas en los dos idiomas.

## DEC-064 · La guía muestra cómo llegar a cada sección

Juan lo pidió (30 dic 2026): quien usa la guía entendía qué hacer en cada sección, pero no cómo llegar a ella. Las imágenes empezaban ya dentro de «Áreas y mesas» o de «Personal». Pidió hacerlo para todo.

- **Cada tarea empieza por el camino:** la portada de Zitas, el inicio de sesión si lo pide, la pantalla entera con el menú a la izquierda, la entrada del menú de cerca y «Ya llegó», con la pantalla de destino. Una etiqueta dice en qué parte se está: «Cómo llegar» o «Qué hacer». En la caja y la cocina, el camino es la portada en el celular y el PIN.
- **Quien ya está ahí se lo salta** con «Ya estoy ahí». «Abrir esta página» abre la sección de verdad en otra pestaña.
- **Las pantallas enteras llevan arriba la barra del navegador** con la dirección real, para distinguirlas de los detalles de cerca.
- **Cuarto dibujo, «¿Dónde está cada cosa?»:** las 22 entradas del menú del backoffice, con sus mismos nombres, íconos y grupos. Cada una muestra el camino y para qué sirve, y enlaza con la tarea que la explica, si la hay.
- **Dos tareas nuevas:** «Conocer el menú» (también desde un celular, con las tres rayas) y «Poner su logo y sus colores».
- **La guía completa** (`/setup/all` y la consola) abre cada paso del backoffice con la misma imagen del menú.
- Los caminos están en `apps/web/src/help/easy-places.ts`. `e2e/help.spec.ts` compara esa lista con el menú real: **una sección nueva del backoffice sin su camino hace fallar la prueba.**

## DEC-065 · La ayuda del backoffice es la guía con dibujos, por puesto

Juan lo pidió (30 dic 2026): la «Ayuda» del backoffice abría los manuales de texto en otra pestaña. Pidió que salga ahí la guía, pero solo de cómo manejar el backoffice, la caja, el mesero y la cocina, sin el montaje desde cero.

- **«Ayuda» es una página del backoffice** (`/backoffice/help`) con cuatro dibujos: Backoffice, Caja, Mesero y Cocina. La abren el menú y el botón de arriba, y la ve cualquiera que haya entrado, porque no muestra datos del restaurante.
- **Cada puesto tiene su lista** (21, 14, 14 y 8 tareas), ordenada por lo que se hace cada día y lo que pasa a veces. Una tarea puede estar en varias listas; se escribe una sola vez.
- **Nada de montar un restaurante.** Juan lo precisó: en el backoffice va solo lo suyo. Quedan fuera poner el número UID y crear la caja, la cocina y su pantalla. Las tareas compartidas con la guía de montaje se dicen para un restaurante que ya funciona («Agregar un plato», no «Crear un plato»; `RUNNING` y `setup` en el código). El «Resumen» enlaza a esta ayuda y ya no a «Paso a paso», y los manuales por puesto ya no tienen esa pestaña.
- **27 tareas nuevas**, las que faltaban para el trabajo de todos los días. En el backoffice: practicar, cambiar un precio, extras, acomodar las mesas, cambiar un PIN, alguien que se va, horas, ventas y cierre de un día. En la caja y el servicio: entrar y salir, para llevar, alergia, quitar un plato, cambiar de mesa, descuento, dividir la cuenta de dos formas, devolver dinero, copia del recibo y sacar dinero. En la cocina: entrar, un plato a la vez, alergia, plato anulado, recuperar un pedido y sin internet.
- **Dentro del backoffice, el camino empieza en el menú:** se quitan la portada y el inicio de sesión, porque quien lee ya entró (`outside` en `easy-places.ts`).
- **Los mismos dibujos en la caja y la cocina:** el «?» abre el manual del puesto y, encima, sus tareas en imágenes (`/help/{de,es}/{waiter,kitchen,manager,owner}`). Sin internet se ocultan y queda el manual de texto, que sí está guardado en el aparato (RNF-21).
- **Idiomas:** la guía está en alemán y español. Con el backoffice en francés, italiano o inglés, el marco sale en ese idioma y la guía en alemán, con el botón para cambiarla.
- La guía para montar un restaurante (`/help/{de,es}/setup`) no cambia, pero solo se llega con su enlace, que manda DINOLABS, o desde la consola (`/support/guide`).
- Las listas están en `apps/web/src/help/easy-jobs.ts` y las tareas nuevas en `easy-tasks.ts`. `e2e/help.spec.ts` recorre todas, y una lista que nombra una tarea inexistente hace fallar la página.

## Decisiones abiertas (sección 20), por cerrar antes de la fase indicada

| Decisión                                                                               | Antes de | Quién decide |
| -------------------------------------------------------------------------------------- | -------- | ------------ |
| Proveedor de hosting y de almacenamiento S3 en Suiza (el software es neutral, DEC-045) | Piloto   | Juan y socio |
| Dominio y zona DNS de los hubs (HTTPS en la LAN, DEC-045)                              | Piloto   | Juan y socio |
| Precios reales de los planes y add-ons (el catálogo es un ejemplo, DEC-045)            | Piloto   | Juan y socio |
| Proveedor de pago online (TWINT y tarjeta en QR/web)                                   | Fase 5   | Juan y socio |
| Validar el redondeo de las devoluciones en efectivo (DEC-038) y el Z basado en recibos | Piloto   | Fiduciaria   |
| Precio por sede en CHF y qué incluye                                                   | Piloto   | Juan y socio |
| Hardware recomendado por sede y quién lo instala                                       | Fase 6   | Juan y socio |
| Impresoras del piloto: ¿hacen falta ePOS o CloudPRNT?                                  | Fase 6   | Juan y socio |
| Modelo de soporte del piloto (horario, canal, persona)                                 | Fase 6   | Juan y socio |
| Nombre comercial definitivo en Suiza                                                   | Piloto   | Juan y socio |
