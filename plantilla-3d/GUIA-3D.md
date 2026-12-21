# Guía 3D del canal (estilo obligatorio desde el 21 dic 2026)
Decisión del dueño: **todos los reels, todos los días, en 3D**, con Clawd dentro de la escena. Modelo aprobado: el arca de Noé (esta misma plantilla).

## Cómo hacer una película nueva
1. Copia `plantilla-3d/` a `lemo-opuscar/films/SLUG/` (sin esta guía ni `ejemplo-aldea.js`).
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

## Revisión en la nube (sin tarjeta gráfica, solo fotogramas)
`LEMO_ANGLE=swiftshader node core/render/still.mjs films/SLUG 0 3.6 6.5 … --size 1080x1920 --out films/SLUG/out` y lo mismo con `films/SLUG/cover 0`. Siempre a 1080x1920. Mira el cuadro 0, uno por plano, los dos lados de cada corte y el último. El MP4 final solo se hace en la laptop.
