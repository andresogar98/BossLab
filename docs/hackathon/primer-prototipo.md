# Primer prototipo de BossLab

El 9 de diciembre de 2026 se construyó la primera versión del taller, el jugador y la reproducción de intentos. El jugador público usa el mismo motor Rust/WebAssembly que la vista previa. El combate avanza a 60 pasos de simulación por segundo. El editor React se carga en su propia ruta.

## Uso del AWS Agent Toolkit

Se utilizó la CLI oficial de AWS para Windows, versión 2.43.5, y se instaló la habilidad con:

```console
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
```

El instalador confirmó `Installed aws-amplify (v3) to Codex`. La guía de esa habilidad se aplicó para definir la configuración de Amplify Gen 3, seleccionar `dist` como directorio de salida y preparar la futura entrega de artefactos precompilados mediante GitHub Actions. La implementación usa credenciales temporales de OIDC cuando se autorice el despliegue. En esta etapa solo se preparó y comprobó la aplicación local. [Guía de AWS](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)

## Resultados del prototipo local

La misma grabación de 104 pasos se reprodujo en perfiles limpios de Chromium y Firefox. Ambos motores devolvieron los impactos, el paso final y el resultado esperados. Las pruebas automatizadas del núcleo compararon también las posiciones de cada proyectil paso a paso. En una vista de 390 píxeles de ancho se comprobó el control táctil y el registro de ese movimiento en el intento.

En Chromium de escritorio, con caché vacía, 5 Mbit/s y 100 ms de latencia simulados, el enlace directo transfirió 63 265 bytes (61,8 KiB) hasta registrar el primer disparo. Los tres recorridos automatizados tardaron 960, 913 y 914 ms desde la navegación. Se utilizó la distribución de producción servida por HTTP local sin compresión de archivos. El jugador cargó el módulo WebAssembly y las piezas del combate sin descargar React ni el editor. Estos tiempos corresponden al equipo de desarrollo.

## Prueba pendiente en el equipo mínimo

Equipo objetivo: Intel Pentium de tercera generación y 3 GB de RAM. Anotar modelo, sistema, navegador y memoria de la pestaña. Medir la carga en frío desde una conexión de 5 Mbit/s y 100 ms de latencia hasta la primera respuesta del personaje. El objetivo es 3 segundos y 750 KiB o menos. La prueba de estrés prevista dura 60 segundos con 150 proyectiles y un percentil 95 de intervalos entre cuadros de 33,3 ms o menos.
