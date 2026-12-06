# Tres veces pesebre — Tratamiento

**Estilo:** Paper-cut Lightbox (`styles/paper-lantern`), marca `clawd-papel`. **Formato:** vertical 1080×1920, 30 fps, unos 42 s (tope 45 s), −14 LUFS.
**Idioma:** español latino, voz Kokoro `ef_dora`, `lang: es-419`, velocidad 1.0, sin efectos; subtítulos quemados con palabras clave en oro y `subtitulos_es.srt`.
**Subnicho:** Biblia: datos · Navidad (personaje famoso + cifra). **Publicación prevista:** 20–23 dic, 19:30 Bogotá.
**Fuente (RV60):** Lucas 2:1–7 (el viaje a Belén y «no había lugar para ellos en el mesón», 2:7), 2:8–12 (los pastores y la señal, 2:12), 2:16 (los pastores lo hallan); Isaías 1:3 («El buey conoce a su dueño, y el asno el pesebre de su señor»).
**Cifras (máx. 3, solo en voz, subtítulos y descripción):** «pesebre» 3 veces en Lucas 2 (2:7, 2:12, 2:16), contadas «una, dos, tres»; el buey y la mula, 0 veces en Lucas. Nada más.

## 1. Tres estructuras posibles

1. **Cronológica (viaje):** Nazaret → camino → Belén → mesón → establo → pastores. Fiel y clara, pero el pesebre y el buey y la mula llegan después del segundo 15: el gancho se pierde, y es el problema n.º 1 del canal (retención 8,5 % en `clawd-papel`).
2. **Mito y texto (antes/después):** se abre con el pesebre «de casa», lleno de figuras, y se van retirando las que Lucas no nombra hasta dejar solo lo del texto. Visual y directo, pero suena a «lo haces mal», justo el tono que la investigación prohíbe, y deja a Clawd fuera de Belén, como un comentarista.
3. **La cuenta de las tres veces, en bucle (elegida):** abre en el pesebre a oscuras con María acostando al niño (la imagen del título), y Clawd sale a recorrer Belén contando las tres veces que Lucas dice «pesebre»: **una** en el mesón lleno, **dos** en el campo de los pastores, **tres** cuando los pastores llegan. Entre la una y la dos, la pregunta que todos traen: «¿y el buey y la mula?», con su respuesta en Isaías y con cariño hacia la tradición. Cierra en el mismo pesebre, ahora en oro.

**Por qué la 3:** María y Jesús en la primera palabra y el «¿por qué?» antes de los 3 s; la cifra (tres veces) ordena toda la película y da una escena a cada vez, como pide la regla de datos; el buey y la mula, que es lo que trae a la gente (197K y 137K en la temporada), se responden en el centro sin polémica; y el bucle oscuro → oro cumple el arco del canal. Clawd camina por cada lugar donde ocurre cada dato.

## 2. Idea y arco

**Logline:** la noche en que nació Jesús, Clawd recorre Belén contando las tres veces que Lucas escribe «pesebre», y descubre que el comedero donde María acostó al niño fue la señal que Dios dio para encontrarlo.

- **Planteamiento (0–9 s):** pesebre a oscuras, María acuesta al niño. ¿Por qué en un comedero? Lucas lo cuenta tres veces. **Una:** el mesón lleno.
- **Giro 1 (9–21 s):** en el refugio de los animales Clawd busca al buey y a la mula. *Silencio.* Lucas no los nombra; vienen de Isaías 1:3, y la tradición, desde muy antiguo, los puso ahí. Entran al pesebre como piezas de papel que alguien coloca con cariño.
- **Giro 2 (21–28 s):** **dos:** el campo de los pastores en la noche más oscura. *Silencio.* Una luz baja del cielo: la señal es «un niño acostado en un pesebre».
- **Clímax (28–33 s):** **tres:** los pastores corren, las paredes de papel del refugio se abren capa por capa y la luz del campo las atraviesa hasta el pesebre. Clawd se queda quieto, a un lado.
- **Final (33–42 s):** Dios eligió una señal que hasta unos pastores podían encontrar. Clawd mira a cámara y pregunta quién pone al niño en el pesebre en tu casa.

**Eco:** el primer plano y el penúltimo tienen el mismo encuadre del pesebre: al principio una sola linterna en la oscuridad, al final todo el papel encendido en oro, con los pastores, el buey y la mula alrededor.

**Clawd dentro de la historia:** testigo imaginario. No toca al niño, no habla con nadie del relato, no guía a los pastores y no cambia nada. Camina, mira, cuenta con el brazo y, junto al pesebre, se queda quieto y reverente.

## 3. Referencias

- **Lotte Reiniger, *The Star of Bethlehem* (1956) y sus películas de siluetas.**
  - *Aprender:* figuras sagradas legibles solo por perfil, gestos lentos de brazo, fondos de luz degradada detrás del recorte.
  - *No tomar:* sus diseños de personajes, su estrella guía (Lucas no la nombra) ni ningún plano concreto.
- **Belenes de papel recortado y farolillos navideños de capas.**
  - *Aprender:* la escalera de valores de un belén en caja (cielo claro, colinas, refugio oscuro delante), la luz que sale de un solo punto central.
  - *No tomar:* ningún diseño concreto de belén ni de lámpara.

**Frente a Jonás y a la demo:** cambia la estructura (cuenta de tres en bucle frente a *in medias res*), la apertura (una linterna sobre un pesebre, no un punto de luz en un vientre), el plano firma (paredes de un refugio que se abren hacia fuera para dejar entrar luz que viene de lejos, no costillas que dejan salir), el recorrido de cámara (calle → mesón → campo → camino, horizontal; Jonás era vertical, hacia abajo), la música (flauta pastoril y caja de música, sin coro de tormenta) y el final (vuelta al mismo encuadre en oro, no una playa).

## 4. Guion (borrador de narración)

99 palabras. Ninguna línea empieza con J. Las *palabras en cursiva* van en oro en el subtítulo. Tiempos estimados; los definitivos salen de `voices/dur.json` en `tools/timeline.py`.

| # | Texto | Pausa después | Referencia |
|---|---|---|---|
| l01 | María acostó a *Jesús* en un *pesebre*. | .30 | gancho, 2:7 |
| l02 | Un *comedero*. ¿Por qué? | .35 | |
| l03 | Lucas lo cuenta *tres veces*. | .35 | 2:7, 12, 16 |
| l04 | *Una*: no había lugar para ellos *en el mesón*. | .40 | 2:7 |
| l05 | ¿Y el *buey* y la *mula*? | **1.30 (silencio 1)** | |
| l06 | Lucas *no los nombra*. | .40 | |
| l07 | Vienen de *Isaías*: el buey conoce a su dueño, | .25 | Is 1:3 |
| l07b | y el asno, *el pesebre de su señor*. | .40 | Is 1:3 |
| l08 | Desde muy antiguo, la *tradición* los puso aquí. | .45 | |
| l09 | *Dos*: el ángel dio a los pastores *una señal*: | **1.50 (silencio 2)** | 2:9–12 |
| l10 | un niño acostado *en un pesebre*. | .40 | 2:12 |
| l11 | *Tres*: fueron deprisa… y *lo hallaron*. | 1.20 (clímax) | 2:16 |
| l12 | Dios eligió una señal que hasta unos *pastores* podían *encontrar*. | .45 | |
| l13 | En tu casa, ¿quién pone al niño *en el pesebre*? | hasta el final (≥ 2.2) | CTA de una palabra |

Notas de voz: «Isaías» y «mesón» se comprueban con whisper (posible «Isaias»/«meson»: si el resto coincide, va al campo `asr`). «Deprisa» es la palabra de RV60 «apresuradamente» dicha en corto; el subtítulo dice lo mismo que la voz.

## 5. Lista de planos (12) y dónde está Clawd

Tiempos estimados (≈ 42 s). Clawd en `u` .0026–.0034 salvo donde se indica. La banda inferior (350 px) queda siempre oscura para el subtítulo.

| # | Tiempo | Plano y acción | Encuadre y cámara | Clawd: dónde está y qué hace | Por qué |
|---|---|---|---|---|---|
| P1 | 0–4.1 | **El pesebre a oscuras.** Refugio de piedra en capas índigo, una sola linterna colgada. María (`kneel`) baja los brazos y acuesta al niño (silueta envuelta, hoja aparte) en el pesebre de paja. Título de papel «El pesebre · Lucas 2» crece desde su borde arriba y se queda 4 s. | Primer plano del pesebre, frontal; *dolly* lento hacia dentro desde el segundo 0 | A la izquierda del pesebre, a un paso, quieto. Mira al niño; en «¿Por qué?» gira solo los ojos a cámara (`look`). Su resplandor es la segunda luz de la escena | Gancho: persona famosa + gesto raro en la primera palabra, escena ya en movimiento |
| P2 | 4.1–6.0 | **Belén de noche.** Calles de casas de techo plano con ventanas encendidas, cielo de estrellas (sin estrella guía). | Plano general, viaje lateral con paralaje (tres filas de casas a velocidades distintas) | Camina por la calle de izquierda a derecha (`walk`, `stride`); en «tres veces» levanta el brazo derecho (`aR` 1.8) sin dejar de andar | Clawd sale a recorrer el lugar del dato; cambio de escala tras el primer plano |
| P3 | 6.0–9.0 | **El mesón lleno.** Fachada con ventanas encendidas llenas de siluetas (`sit`, `stand`); José (`stand`) y María (`stand`) delante, mirando. Sin posadero ni puerta que se cierra. Las ventanas son la única luz cálida: no es de ellos. | Plano medio frontal, cámara fija con leve *push* | Junto a José, más bajo que él; sube la vista de ventana en ventana (`look`), en «Una» levanta un brazo (`aL` 1.2) y lo baja despacio | Primera vez: el porqué del comedero, sin culpar a nadie |
| P4 | 9.0–13.4 | **El refugio, buscando.** Interior: pesebre al centro con el niño, María y José a los lados, dos rincones vacíos con paja. **Silencio 1** sobre el rincón vacío. | Plano general, paneo que sigue a Clawd; tras el silencio, *rack focus* del rincón vacío (delante) al pesebre (detrás) | Camina hacia el rincón vacío de la derecha, mira a un lado y a otro; en el silencio se queda quieto de espaldas al pesebre, mirando el hueco | La pregunta del título en escena; el silencio pesa porque el rincón está vacío |
| P5 | 13.4–18.6 | **La imagen de Isaías.** Otra pila, otro tiempo: colinas en violeta gris, un dueño (`stand`) junto a una cerca; un buey camina hasta él; un asno va a su pesebre de piedra. | Plano general, viaje lateral lento a la par del buey | Sentado en la cerca (`tuck`), los mira pasar; la cabeza sigue al buey (`look`) | «Otra escalera = otro lugar»: se ve que el buey y el asno vienen de otro libro |
| P6 | 18.6–21.4 | **La tradición los pone.** De vuelta al refugio: el buey y la mula entran deslizándose desde los bordes, como piezas de papel sobre un palo, y se asientan en los rincones vacíos. La luz sube un grado. | Plano general, *dolly* hacia atrás | Se aparta un paso para dejarles sitio y se queda quieto a la derecha del pesebre, brazos abajo | Movimiento propio del papel (una hoja nueva entra en la pila): la tradición se ve como un gesto de cariño, no como un error |
| P7 | 21.4–25.5 | **El campo de los pastores.** La noche más oscura de la película: colinas en capas, ovejas, tres pastores (`sit`) junto a un fuego mínimo. **Silencio 2**: el fuego baja, todo queda quieto. | Plano general, inclinación hacia arriba del campo al cielo negro | Sentado entre las ovejas, al lado del pastor más cercano; en el silencio levanta la vista al cielo | Segunda vez; la oscuridad prepara la luz |
| P8 | 25.5–27.8 | **La luz del ángel.** Una columna de luz baja del cielo y enciende las capas de arriba hasta el campo (solo las de arriba: la travesía completa queda para el clímax). El ángel no tiene figura: solo luz. Los pastores pasan de `sit` a `kneel` en un fundido de hojas. | Plano fijo; solo cambia la luz, con un *push* mínimo al final | Se cubre los ojos con un brazo (`aL` 2.2) y luego lo baja despacio, deslumbrado, sin moverse del sitio | La señal: lo dice la luz, no una figura |
| P9 | 27.8–29.6 | **Deprisa.** Los pastores y Clawd cruzan las colinas hacia Belén; las capas cercanas pasan rápido, el pueblo de fondo apenas se mueve. | *Travelling* acompañando, el plano más rápido | Corre detrás del último pastor (`walk` rápido, `stride` alto) | La única aceleración clara de la película |
| P10 | 29.6–32.8 | **PLANO FIRMA: el refugio se abre.** Llegan a la fachada del refugio; en «lo hallaron» las paredes de papel se separan en mitades, capa por capa (fachada, muro medio, muro del fondo), y la luz que quedó sobre el campo atraviesa todas las capas hasta el pesebre. El oro sube por la escalera de valores de atrás hacia delante. | *Dolly* hacia dentro a través de las capas que se abren, que termina en el pesebre | Se detiene en el umbral, a un lado, y se queda inmóvil; brazos abajo, parpadeo lento (`blink`), resplandor propio al 60 % para no competir con el niño | Tercera vez y clímax: la luz que vino de lejos encuentra el pesebre |
| P11 | 32.8–36.4 | **Todo en oro.** El mismo encuadre de P1: María y José, los pastores de rodillas, el buey y la mula, el niño en el pesebre; todo el papel encendido. | Plano general, *dolly* hacia atrás lento (el respiro de la película) | Pequeño a la izquierda del pesebre, en el mismo sitio que en P1, quieto y reverente | El eco del comienzo; la lección dicha sobre la imagen completa |
| P12 | 36.4–42 | **Clawd a cámara.** El pesebre desenfocado en oro detrás. | Plano medio de Clawd, fijo con microderiva | Gira el cuerpo hacia el espectador, los brazos abiertos a media altura (`aL`/`aR` .9) en la pregunta; se queda así hasta el final | La pregunta final, de una palabra; el último subtítulo dura hasta el fin |

**Movimientos de cámara usados:** *dolly* in (P1, P10), viaje lateral con paralaje (P2, P5), paneo (P4), *rack focus* (P4), *dolly* out (P6, P11), inclinación hacia arriba (P7), plano fijo con luz (P8), *travelling* acompañando (P9). **Transiciones:** fundidos de 0.5–0.9 s y, entre P8 y P9, la luz se mantiene encendida sobre el corte; entre P9 y P10, corte sobre el paso.

### Piezas para el animador (`src/actors.js` y `shots.js`)

- **Ya existen:** `clawd()` (todas las poses de arriba), `human()` en `stand`/`sit`/`kneel` con brazo articulado (María, José, pastores, gente del mesón, el dueño de Isaías), `skyPanel` con estrellas, `moon()` como linterna y fuego (radio pequeño, ganancia baja), `burst()` para la luz del ángel, `waveFill` para el perfil de las colinas, la lógica de «mitades que se separan» de `belly()`/S10 para las paredes del refugio, las ventanas emisivas de `sheet`.
- **Hay que añadir (silueta lateral, solo rotación):** `buey()` y `asno()` (cuerpo + cabeza que gira en el cuello), `oveja()` (cuerpo redondo con patas, sin articulación), `pesebre()` (comedero de piedra o madera con paja) con el niño envuelto como hoja aparte, y la fachada del mesón y las casas de Belén como capas con ventanas recortadas.
- El buey y la mula aparecen solo desde P6; en P1–P5 los rincones del refugio están vacíos.

## 6. Mapa de ritmo y música

Rejilla a 72 bpm (compás de 3.33 s). Sin batería; solo golpes sueltos de tambor de mano.

| Sección | Tiempo | Música | Ambiente | Foley | En qué cae |
|---|---|---|---|---|---|
| Pesebre a oscuras (P1) | 0–4.1 | Caja de música, motivo de 4 notas desde el segundo 0, piano de fieltro debajo | Habitación de piedra, respiración de animales lejana | Roce de paja al acostar al niño; tira del título que crece (papel) | Motivo empieza en 0.0; el niño toca la paja en «pesebre» |
| Belén y mesón (P2–P3) | 4.1–9.0 | Arpa en corcheas suaves, la caja de música sigue | Murmullo del pueblo, voces dentro del mesón (pisa el corte desde P2) | Pasos de Clawd en tierra; postigo de madera | Cada «una/dos/tres» lleva una nota de celesta |
| Búsqueda (P4) | 9.0–10.7 | El arpa se queda en una sola nota | Paja, una gota | Pasos que se detienen | — |
| **Silencio 1** | 10.7–12.0 | **Nada** | Solo tono de sala (≤ −45 dB) | — | El primer sonido después es la voz «Lucas no los nombra» |
| Isaías (P5) | 13.4–18.6 | Flauta de caña sola, otra tonalidad (otro lugar) | Viento suave en colinas | Pezuñas lentas, el mugido corto del buey en «conoce a su dueño» | El asno llega a su pesebre en «su señor» |
| Tradición (P6) | 18.6–21.4 | Vuelve la caja de música, ahora con cuerdas suaves | Refugio, más cálido | Dos roces de papel que se deslizan (buey, mula) y un toque de cartulina al asentarse | Cada animal se asienta en un tiempo fuerte |
| Campo (P7) | 21.4–24.0 | Flauta pastoril grave, notas largas | Grillos y esquilas de ovejas (entran 1 s antes del corte, en P6) | Chasquido del fuego | — |
| **Silencio 2** | 24.0–25.5 | **Nada** | Los grillos se cortan; solo tono de sala (≤ −45 dB) | — | El primer sonido después es el clic de luz + brillo ascendente: el sonido más importante de la película |
| Luz del ángel (P8) | 25.5–27.8 | Celesta y cuerdas agudas que se abren | — | Clic de lámpara, destello sostenido | La luz llega al campo en «señal… pesebre» |
| Deprisa (P9) | 27.8–29.6 | Arpa rápida, golpes sueltos de tambor de mano en cada compás | Viento al correr (el destello de P8 pisa el corte) | Pasos rápidos en hierba | — |
| **Clímax** (P10) | 29.6–32.8 | Crescendo de cuerdas, flauta y celesta; la caja de música repite el motivo de P1 en grande | — | Tres roces de papel que se abren, uno por capa; campanilla en el último | La primera capa se abre en «hallaron» |
| Oro (P11–P12) | 32.8–42 | Solo arpa y caja de música, el motivo de P1 resuelto | Respiración del buey y la mula, paja | Clawd gira (roce corto) | Última nota sostenida hasta el final |

**Transiciones sonoras:** las voces del mesón entran antes del corte de P2 a P3; las esquilas del campo entran antes del corte de P6 a P7 (*J-cut*); el destello del ángel sigue sonando sobre el corte a P9 (*L-cut*).
**Mezcla:** voz al frente (RMS ≈ −18 dB), música 5–6 dB por debajo durante la voz, foley de −24 a −34 dB; final a −14 LUFS. Comprobar por tramos que los dos silencios existen de verdad.

## 7. Color

Escalera de oscuro a oro, sin naranja ni terracota en los fondos (Clawd es el único color fuerte):

- P1: índigo casi negro (`#070b1c` → `#1a2348` → `#0a0f24`), linterna ámbar `#ffb862`.
- P2–P3: noche de Belén, azul (`#0d1638` cielo → `#4a5f94` casas lejanas → `#1c2852` → `#080c1e`), ventanas `#ffc070`.
- P4/P6: refugio en azul pizarra (`#2a3350` → `#151b30` → `#080a14`); en P6 la luz sube un grado.
- P5 (Isaías): violeta gris (`#b8a8c8` → `#7a6e96` → `#3c3456` → `#141020`): «otro lugar».
- P7: la noche más oscura (`#03050f` → `#141c3a` → `#060812`).
- P8: luz blanca dorada `#fff1c9` → `#ffd78f` atravesando las capas de arriba.
- P10–P12: oro (`#f6d79a` → `#d8a860` → `#7a5a30` → `#1c140a`); la luz pasa las capas hacia tonos cálidos (`tint` en cada cuadro) para que el oro sobre azul no dé verde.

## 8. Subtítulos y título

- Blanco cálido, serif grande para móvil, sobre la banda oscura inferior (`bottom: 350px`), sin tapar figuras, el pesebre ni la luz. Palabras clave en oro. Máximo unos 26 caracteres por línea, dos líneas.
- **Título solo al inicio:** tira de papel «El pesebre» con «Lucas 2» debajo, que crece desde su borde en P1 y se va con el fundido a P2. Ningún otro texto en pantalla: ni contadores para «una, dos, tres», ni versículos, ni CTA gráfico.
- El último subtítulo (l13) dura hasta el final.

## 9. Portada

- **Gancho (Cinzel, 5 palabras):** «¿El buey y la mula?», entre 270 y 700 px desde arriba, sobre el cielo oscuro del refugio.
- **Imagen:** el plano P11 recompuesto: Clawd grande (`u` .0036) en primer término a la izquierda, quieto, mirando el pesebre encendido en el centro con el niño envuelto; María de rodillas detrás; el buey y la mula a los lados con su borde de luz; la luz dorada entra desde arriba atravesando las capas. El 20 % inferior vacío y oscuro.
- **Título de YouTube:** «¿Por qué María acostó a Jesús en un pesebre? Lucas lo cuenta 3 veces #shorts». La cifra y el buey y la mula van en la descripción con las referencias.

## 10. Reglas de fidelidad

- Dios y el ángel no aparecen como figura: solo luz. Jesús niño, María, José y los pastores son siluetas serenas, sin rostro ni caricatura.
- Solo lo que dice Lucas: no hay posadero que rechaza ni puerta que se cierra (2:7 solo dice que no había lugar); la voz no dice «cueva» ni «establo»; María no viaja en burro; no hay estrella guía en Lucas (las estrellas del cielo son genéricas; los magos son de Mateo y no salen).
- El buey y la mula **no** se presentan como parte de Lucas: entran después, en P6, como piezas que la tradición coloca, y se nombran con cariño. Se dice que vienen de Isaías 1:3 y que la tradición los leyó así «desde muy antiguo», sin fechas, autores ni siglos inventados, y sin decir que Isaías profetizó el pesebre.
- Nada de «te mintieron», «lo haces mal» ni «el pesebre está mal armado». Ninguna comparación entre iglesias ni la discusión sobre la palabra «mesón».
- La cifra «tres veces» es solo el conteo de la palabra en Lucas 2; sin numerología.
- Clawd es un recurso narrativo: la descripción lo aclara, cita Lucas 2:7, 12, 16 e Isaías 1:3 (RV60) y declara que el video se hizo con IA.
