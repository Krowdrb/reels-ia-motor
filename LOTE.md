# Lote 21 dic 2026 – 12 ene 2027 (un reel por día)

Estado al 2026-12-22 (mañana): 22–25 dic programados; preparadas en 3D y pendientes de render: nacimiento-de-jesus-3d (reemplazo del 24), mana-cuarenta-anos (26) y sara-madre-a-los-90 (27). Faltan por preparar 16 días: 28 dic – 12 ene.

Estado al 2026-12-21 17:30 Bogotá: 5 de 23 días programados (21–25 dic); Josías, Gedeón y el nacimiento, ya con Camila. Desde el 25 dic, todo en 3D. Render en la laptop con 3-renderizar-lote.bat (D:/reels); la nube prepara y programa.

| Día | Slug | Hora (mejor TikTok) | Estado |
|---|---|---|---|
| 21 dic | medidas-en-la-biblia | 18:00 | programado en Metricool |
| 22 dic | josias-ocho-anos | 10:00 | programado en Metricool |
| 23 dic | gedeon-300 | 10:00 | programado en Metricool |
| 24 dic | nacimiento-de-jesus | 18:00 | programado en Metricool |
| 25 dic | noe-un-ano-en-el-arca (3D) | 10:00 | programado en Metricool |
| 26 dic | mana-cuarenta-anos (3D) | — | preparado, falta render |
| 27 dic | sara-madre-a-los-90 (3D) | — | preparado, falta render |
| 28 dic en adelante (3D) | temas.md (Simeón 29 dic, Ebenezer 31 dic, magos 5–6 ene, Bautismo 10 ene) | — | por hacer (propuesta en investigacion/2026-12-21.md) |

Si un día pasa sin video, su película pasa al siguiente día libre; nacimiento-de-jesus se queda en el 24.

## Render en el PC (Git Bash, con lemo-opuscar instalado)
Cada carpeta `guiones/SLUG/` está completa (voz, subtítulos, escenas, música, portada `SLUG.jpg`, `descripcion.txt`).
```sh
cp -r reels-ia-motor/guiones/SLUG lemo-opuscar/films/
sh lemo-opuscar/films/SLUG/build.sh      # deja films/SLUG/SLUG.mp4
```
Después del render: revisar movimiento y transiciones (en la nube solo se vieron fotogramas), volumen −14 LUFS y duración; luego subir a reels-ia-videos y programar.
Vigilar: medidas (subtítulos de 3 líneas en l01 y l08); josias (P4, hilo de luz sobre Joás; P7, andamio en el borde); nacimiento (P4 empieza casi negro ~0,6 s a propósito; giro de la puerta en P11).

Tiempo real en la laptop: un reel 3D de 24,6 s se renderiza en unos 5 minutos en total.
