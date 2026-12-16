# ElemGirls: Heartbound

Heartbound is an independent narrative companion project set in the ElemGirls universe.

## 0.1.0 preview

- React 19 + TypeScript + Vite.
- Imports the existing 250-character ElemGirls catalogue from the main project.
- Search and filter by character name, ID, group and personality.
- Character profiles with original SVG artwork loaded from the ElemGirls repository.
- Short branching story scenes and a local friendship progress system.
- Progress is stored in the current browser using localStorage.
- Responsive layout for desktop and mobile.

## Run locally

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run check
npm run build
```

## Project boundaries

Heartbound is a story and friendship experience. It is not an adult-content service, dating service, or substitute for real-world relationships. Character interactions are fictional, respectful and non-sexual. This preview does not collect account data.

## Data source

The character catalogue and artwork belong to the separate [ElemGirls repository](https://github.com/Reaccionador2Jeje/ElemGirls). Heartbound reads a snapshot of `src/catalog.json` stored in `public/data/elemgirls.json`.


## Heartbound 0.2.0

- Conversaciones narrativas locales con los personajes.
- Respuestas contextuales según temas frecuentes y personalidad del personaje.
- Historial independiente por personaje, guardado en el almacenamiento local del navegador.
- Controles para borrar el historial de una conversación.
- El motor funciona sin API externa ni servidor permanente; no es un modelo de IA generativa.


## Heartbound 0.3.0

- Historias con dos etapas de decisiones y desenlaces narrativos.
- Las elecciones de historia se registran en el diario de aventuras.
- Diario local con hasta 200 recuerdos y opción para borrarlo.
- Tres eventos narrativos de Lumina con recuerdos guardados en el diario.
- Nuevas secciones de navegación: Diario y Eventos.
- Todo el progreso sigue almacenado en el navegador del dispositivo.
