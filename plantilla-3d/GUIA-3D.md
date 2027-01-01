# Guía 3D del canal (estilo obligatorio desde el 21 dic 2026)
Decisión del dueño: **todos los reels, todos los días, en 3D**, con Clawd dentro de la escena. Modelo aprobado: el arca de Noé (esta misma plantilla).

## Cómo hacer una película nueva
1. Copia `plantilla-3d/` a `lemo-opuscar/films/SLUG/` (sin esta guía, `ejemplo-aldea.js` ni `herramientas/`).
2. Escribe `TREATMENT.md`, `voices/lines.json`, `SCRIPT` de `tools/timeline.py`, `src/shots.js`, `mix.py`, `cover/cover.js`, `descripcion.txt` y `CREDITS`. Borra las voces de Noé. `src/arca.js` solo se queda si sale el arca; si no, bórralo y crea el decorado de esta historia (p. ej. `src/set.js`).
3. **No cambies `src/kit3d.js`** salvo para añadir una pieza que sirva a otras historias; en ese caso, actualiza también la de `plantilla-3d/`.
4. Voz de respaldo con Kokoro (`ef_dora`, `es-419`, speed .95) y `python tools/timeline.py`. La laptop pone después la voz de Camila.
5. Revisa con fotogramas y guarda todo en `guiones/SLUG/`, con la portada como `SLUG.jpg`.

## El reloj
`timeline.json` = `{DUR, L:{id:{at,dur}}, subs}`. Los cortes salen del final de las frases (`E('l1')+.18`) y las acciones, de una fracción de su frase (`L.l5.at+L.l5.dur*.70`). **Nunca pongas segundos fijos dentro de una frase:** la voz de Camila dura distinto. Prueba siempre también con `dur.json` × 1,18.

## Piezas de `kit3d.js`
- **Ambiente:** `mood('tormenta'|'noche'|'amanecer'|'dia'|'nublado'|'atardecer', {flash, rainbow, star, sun:[x,y,z]})`. Ajuste fino con `light(cielo, suelo, int, colorSol, int, posSol, colorRelleno, int, posRelleno)`. En tierra: `sea.visible=false`.
- **Suelo:** `terrain((x,z)=>altura, TIERRA.desierto|pradera|roca, {n,size,cx,cz,shadow})`. Usa la misma función de altura para apoyar a los personajes. `fb(x,z)` y `nb(x,z)` dan ruido.
- **Personajes:** `fig({h,c1,c2,staff,beard})`, `sheep(sc)`, `walk(g,t,x,z,y)`; `dove` + `fly(puntos,q,t)` + `wing(t,aleteo)` (ocúltala si no sale: `dove.visible=false`).
- **Clawd:** `setC({p, ry, s, aL, aR, walk, st, blink, rz, rx})`. `ry=0` mira a +z; `aL/aR` levantan los brazos; `st` .55 y `walk: t*13` para caminar; `cLight` es una luz cálida para que destaque.
- **Decorado:** `house(w,h,d,{door,light,doorX,color})`, `palm(s)`, `torch(I)` (llama a `.userData.tick(t)` en cada cuadro), `wood(...)`, `stone(...)`, `M({...})`, `mkBolt(pos,semilla)`. El resto se construye con geometrías de three.js (`T`).
- **Aldea y desierto (22 dic):** `tent(ancho,fondo,alto,{map:cloth(base,raya)})`, `manger`, `cradle`, `baby` (envuelto, sin rostro), `kneel({lean})` (el torso se inclina con `.userData.up.rotation.x`), `hold(fig,1)` (brazos que sostienen algo), `jar`, `basket`, `straw`, `oak`.
- **Más piezas (22 dic, noche):** `sleeper` (persona dormida), `carry(fig,baby)` (bebé en brazos), `column(alto,radio)` (templo o palacio).
- **Más piezas (23 dic):** `roca(ancho,alto,fondo,semilla)`, `alza(fig,k)` y `alzaK(kneel,k)` (brazos en alto), `soldier({h})`, `horse(escala)` con `.userData.go(fase,k)`, `chariot(escala)` con `.userData.roll(ángulo)`, `flames(ancho,alto,capas)` y `ripples(radio)` con `.userData.tick`, `reeds(n,f)` (juncos). Río: `sea.visible=true`, `U.A.value=.03`, y un terreno que baje de 0 en el cauce.
- **Más piezas (24 dic):** `camel(escala,color,[manta,borla])` con `.userData.go(fase,k)` y asiento en y=2.12 (la película `cuantos-magos` lo usa con jinetes); `estrella(radio)`, estrella con destellos que se puede mover (colócala respecto a la cámara).
- **Luz y aire:** `glow`, `beam` (haz del cielo; ponlo donde no atraviese un techo), `motes` (chispas o polvo), `mist` (neblina baja). La intensidad va en `.material.uniforms.k.value` o en `.userData.tick(t,k)`.
- **Multitudes:** `copies(pieza,[[x,y,z,giro,escala],…])` repite tiendas, gente u ovejas casi sin coste; `grains` hace granos sueltos (sube `.count` para que se extiendan). `setOf(...)` agrupa un decorado para encenderlo o apagarlo entero.
- **Encuadre:** `cam.setViewOffset(W,H,0,OY,W,H)` con `OY` de 150 a 235 sube la escena y deja libre la zona de subtítulos.
- **Cierre de cada cuadro:** `finish(t,{ex,rain,ray,fade})` y después `title(t,TÍTULO,REFERENCIA,hasta)`. `ex` = exposición (0,8 de día · 1–1,9 de noche o tormenta); `ray` = rayos de sol.
- **Azar:** solo `seed(n)` y `rnd()`. Nada de `Math.random` ni `Date`: tres procesos dibujan los cuadros por separado y deben coincidir. Todo depende solo de `t`.
`ejemplo-aldea.js` muestra casas, palmeras, antorchas, personas y ovejas de noche, de día y al atardecer.

## Dirección
- De 6 a 9 planos en 25–45 s, cada uno con una acción clara y la cámara siempre en movimiento. Cambia de escala: cerca, enorme, íntimo.
- El primer cuadro ya es espectacular, se ve claro y tiene a Clawd cerca y visible. Sin fundido de entrada.
- El último plano enlaza con el primero para que se repita.
- Clawd está en todos los planos, acompaña y no interviene. Encuádralo entre y=350 y y=1350; los subtítulos van de 1420 a 1620.
- Personas en silueta serena, de espaldas o de lejos: sin rostro. **A Jesús, siempre con luz detrás o de espaldas; a Dios, solo luz** (`ray`, `mood`).
- Pantalla: solo el título inicial y los subtítulos. Nada de tarjetas, contadores, iconos ni textos extra.
- Portada: la misma escena 3D y máximo 3 palabras que no repitan el título.

## Errores que ya pasaron
- Amanecer quemado: baja `ex` a ~0,8. Personajes que parecen maniquíes: no los acerques; usa contraluz.
- Clawd escondido o en sombra al inicio: usa `cLight` y revisa el cuadro 0.
- Figuras cortadas: el cuadro es vertical; aleja la cámara o usa `fov` 46–52.
- Personaje flotando: apóyalo en la función de altura del terreno.

- Clawd cortado en los bordes: con `fov` 42–48 la cámara va a 9–12 unidades y Clawd a menos de ±1,3 en x.
- Un plano hereda giros del anterior (el render usa tres procesos y saldrían saltos): reinicia rotación y posición en cada cuadro y pasa `repetible.mjs`.
- Personaje de pie que atraviesa el techo de la tienda: el alero queda al 52 % de la altura; siéntalo con `kneel` o sube la tienda.

- Fuego quemado en blanco: `flames` con intensidad .25–.35 y `cLight` a 11–13 para que Clawd no quede a oscuras delante.
- La cámara de sombras empieza con otros límites: al cambiarla, compara `c.right` y también `c.top`.
- Todo lo que cambie de escala o de `tick` en un plano se reinicia o se actualiza en cada cuadro (polvo, `scale` de las figuras): `repetible.mjs` lo detecta. Pásalo solo, sin `hoja.sh` a la vez, porque una cierra el navegador de la otra.
- `mist` cerca de la cámara tapa la escena: no sirve como humo de un altar.

- Cámara que gira o corta dentro de un plano: Clawd se sale del cuadro. Colócalo respecto a la cámara con `enc(distancia, lado, {...})` (está en `shots.js` de `elias-doce-cantaros-3d`); distancia 6,2–7 y lado ±0,7.
- Comprueba siempre los dos lados de cada corte: al empezar un plano la cámara suele estar más cerca y corta a Clawd. Corrige con `mix(x inicial, x final, e)`.
- Agua hecha con cilindros parece hielo: usa la falda con hilos (`moja`) y el agua de zanja (`mAg`) de esa misma película.
- Un camino pintado en un terreno lejano sale en escalones: usa `cinta` (en `set.js` de `magos-otro-camino`).

- Figura de rodillas muy inclinada vista por detrás: se abre un hueco en la cintura. Tápalo con una esfera del color de la túnica o no pases de .42.
- `flames` con el plano bajo se corta arriba en línea recta: hazlo más alto (3,5 para 2,4 de ancho) con intensidad .20–.27.
- Jesús visto de frente o de lado: cambia el material de la cara por uno claro que emite luz (`mLz` en `zaqueo-cuatro-veces`), para que haya luz y no un óvalo oscuro. Una capa vista de perfil parece una tabla: ocúltala en ese plano.
- Para que se vea el cielo con una montaña grande detrás, corre la escena de lado (`X0`) en vez de subir la cámara.

- Planos sin cielo (interior, bajo el agua): llama igual a `mood()` al empezar cada cuadro; si no, heredan la tormenta o el relámpago del plano anterior y `repetible.mjs` falla.
- Un ojo hecho con esfera completa se ve por dentro de la boca abierta: usa media esfera hacia fuera.
- Agua cuadriculada como baldosas solo en la laptop (27 dic, `naaman-siete-veces`): el ruido con `fract(p*123.34…)` no da el mismo valor en celdas vecinas en la GTX, y la nube no lo muestra. Todo ruido por celdas de un shader usa la versión con enteros (`hi` en el kit). Al revisar un MP4 con agua, amplía la superficie.

## Herramientas (`plantilla-3d/herramientas/`)
`mix.py` = `mix_inicio.py` + la música de la película + `mix_final.py` (la voz queda siempre unos 9 dB por encima). `hoja.sh SLUG t1 t2…` y `hoja-planos.sh SLUG` hacen hojas de fotogramas; `voz-118.sh SLUG` prueba la voz 18 % más larga; `repetible.mjs` (cópialo a la raíz de lemo-opuscar) comprueba que cada cuadro sale igual sin importar el orden; `mezcla-y-portada.sh SLUG`; `cortes.sh SLUG` hace la hoja del primer cuadro tras cada corte; `nueva.py` crea la carpeta con guion, reloj, descripción y portada; `guardar.sh SLUG "mensaje"` guarda y agrega a pendientes.txt.
Películas de referencia: `nacimiento-de-jesus-3d` (noche, interior, gloria), `mana-cuarenta-anos` (multitud, desierto), `sara-madre-a-los-90` (campamento), `jose-cuatro-suenos-3d` (cuarto, pueblo, huellas, Egipto), `simeon-en-brazos` (templo, azotea, escalinata), `setenta-veces-siete-3d` (salón, lago, calle, cárcel), `ebenezer-hasta-aqui` (ejército, tormenta), `naaman-siete-veces` (río, patio, caravana), `horno-de-fuego-cuatro` (fuego, multitud, estatua), `cana-seis-tinajas` (patio de fiesta, agua y vino que se ven dentro de tinajas), `david-siete-hermanos` (pradera, vuelo de cámara entre dos lugares del mismo terreno), `cuantos-magos` (caravana, puerta de Jerusalén, casa por dentro), `magos-otro-camino` (terraza y sala de palacio, campamento de noche, caminos con `cinta`), `elias-doce-cantaros-3d` (altar piedra por piedra, zanja en el terreno, agua que corre por las piedras, fuego del cielo, 450 figuras), `josue-sol-detente` (ejércitos con estandartes, ciudad amurallada, marcha con antorchas, sol y luna que se colocan respecto a la cámara), `moises-tres-vidas` (cumbre con valle y río abajo, palacio con Nilo y pirámides, zarza que arde sin consumirse, columna de 520 personas), `bautismo-de-jesus` (río que corre hacia el fondo, cielo que se abre con el plano `cielo`, paloma), `zaqueo-cuatro-veces` (sicómoro con rama donde se paran, puesto de impuestos, casa por dentro y por fuera, columnas de monedas que crecen con `.count`), `jonas-tres-dias` (gran `pez` que nada, salta y abre la boca con `.userData.go`, `barco` con vela y bodega, fondo del mar `hondo`, `vientre`, playa con espuma `esp`, `splash`, puerta de Nínive y `filas` que se arrodillan).

## Revisión en la nube (sin tarjeta gráfica, solo fotogramas)
`LEMO_ANGLE=swiftshader node core/render/still.mjs films/SLUG 0 3.6 6.5 … --size 1080x1920 --out films/SLUG/out` y lo mismo con `films/SLUG/cover 0`. Siempre a 1080x1920. Mira el cuadro 0, uno por plano, los dos lados de cada corte y el último. El MP4 final solo se hace en la laptop.

## Estilo cubos (31 dic 2026, serie «Frases de la Biblia»)
Kit `src/cubos.js`, encima de `kit3d.js`: `pelicula({titulo,ref,planos,suelo})` lleva reloj, luz, cámara y Clawd. `a:{l:-1|1,d:mín}` coloca a Clawd solo, entero y por encima de los subtítulos. Piezas: `gente`, `gentio`, `bicho`, `caballo`, `arbol`, `palma`, `casa`, `columna`, `tienda`, `agua`, `fuego`, `desierto`, `prado`, `cerros`, `nubes`.
Los datos de cada película (guion, música, portada, descripción) y las escenas están en `herramientas/frases/pelis/SLUG.py` y `.js`; `fin.sh`, `hoja.sh`, `cierre.sh` y `guarda.sh` (cópialos a `~/fab`) arman, revisan y guardan.
- Diseños propios: nada de nombres, logos, personajes ni texturas de videojuegos.
- Lo que se apaga o se mueve dentro de un plano (`visible`, `scale`, brazos) se vuelve a poner en los demás planos que lo usan; `repetible.mjs` lo detecta.

**Ojo con los muebles (1 ene 2027):** el sitio automático de Clawd no sabe dónde hay mesas ni carros. En los planos con mesa, pon `c:{x,z}` a mano y mira el plano al empezar y al acabar: en tres películas Clawd quedaba metido en la mesa.
