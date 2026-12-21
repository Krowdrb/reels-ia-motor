# Lote 21 dic 2026 – 12 ene 2027 (un reel por día)

Estado al 2026-12-21 08:50 Bogotá: 0 de 23 días programados. Bloqueo: la sesión en la nube no tiene acceso al PC del dueño y el render solo se hace ahí.

| Día | Slug | Hora (mejor TikTok) | Estado |
|---|---|---|---|
| 21 dic | medidas-en-la-biblia | 18:00 | listo para renderizar |
| 22 dic | josias-ocho-anos | 10:00 (o 18:00) | listo para renderizar |
| 23 dic | gedeon-300 | 10:00 (o 18:00) | listo; ya se renderizó el 10 dic y el MP4 se entregó en el chat |
| 24 dic | nacimiento-de-jesus | 10:00 (o 18:00) | listo para renderizar |
| 25 dic en adelante | 40 años de maná; Sara a los 90; luego temas.md | — | por hacer (propuesta en investigacion/2026-12-21.md) |

Si un día pasa sin video, su película pasa al siguiente día libre; nacimiento-de-jesus se queda en el 24.

## Render en el PC (Git Bash, con lemo-opuscar instalado)
Cada carpeta `guiones/SLUG/` está completa (voz, subtítulos, escenas, música, portada `SLUG.jpg`, `descripcion.txt`).
```sh
cp -r reels-ia-motor/guiones/SLUG lemo-opuscar/films/
sh lemo-opuscar/films/SLUG/build.sh      # deja films/SLUG/SLUG.mp4
```
Después del render: revisar movimiento y transiciones (en la nube solo se vieron fotogramas), volumen −14 LUFS y duración; luego subir a reels-ia-videos y programar.
Vigilar: medidas (subtítulos de 3 líneas en l01 y l08); josias (P4, hilo de luz sobre Joás; P7, andamio en el borde); nacimiento (P4 empieza casi negro ~0,6 s a propósito; giro de la puerta en P11).
