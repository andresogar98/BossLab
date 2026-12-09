# BossLab
AWS Amplify Hackaton

BossLab es un taller de jefes arcade para el concurso AWS Amplify Your Ideas. Diseña una criatura, comparte un combate por enlace y usa la repetición de un intento para ajustar su dificultad. [Manual del primer combate](docs/manuales/primer-combate.md)

## Ejecutar en local

Con Node.js 22.18 o posterior de la rama 22 y npm:

```sh
npm ci
npm run dev
```

Abre la dirección que imprime Vite. Para probar la distribución de producción:

```sh
npm test
npm run build
npm run preview
```

El repositorio incluye el motor WebAssembly compilado para que el sitio y sus pruebas funcionen en un clon limpio. Para modificar las reglas del motor, instala Rust, el destino `wasm32-unknown-unknown` y la versión correspondiente de wasm-bindgen:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked
npm run build:motor
npm test
```

El primer módulo se compiló con Rust 1.100.1. Guarda los cambios del código Rust y su módulo generado en el mismo PR.

## Componentes

- `areas/motor` contiene la simulación, las colisiones, la generación de proyectiles y las pruebas de repetición.
- `areas/editor` contiene el taller React, el jugador Canvas 2D y el arte original del espécimen. El enlace de juego carga el jugador independientemente del editor.
- `areas/plataforma` contiene el formato de las versiones y los intentos, los enlaces y el almacenamiento local del prototipo.

## Revisión y despliegue

Abre los PR de funciones contra `develop`. La integración de una versión en `main` se hace mediante otro PR.

El flujo **Desplegar BossLab en Amplify** solo admite ejecución manual en `main`, con confirmación, y apunta al entorno **preview**. Estará disponible en la pestaña Actions cuando su archivo llegue a la rama predeterminada. Los pushes y PR no despliegan.

Cuando el equipo decida publicar, debe existir la aplicación Gen 3 `bosslab` en la cuenta y región elegidas. Configura el entorno GitHub `amplify-preview` con las variables `AWS_REGION` y `AWS_ROLE_ARN`. El rol debe confiar en el proveedor OIDC de GitHub con audiencia `sts.amazonaws.com` y sujeto `repo:andresogar98/BossLab:environment:amplify-preview`, y tener permisos de despliegue solo para el destino previsto. El flujo prueba y compila primero. El trabajo de despliegue recibe únicamente el artefacto generado y la configuración.

[Registro del prototipo para el hackathon](docs/hackathon/primer-prototipo.md)
