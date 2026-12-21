# Changelog

Este archivo documenta cambios relevantes del proyecto.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) y versionado semantico.

## [Unreleased]

## [0.1.1] - 2026-12-21

### Added

- CI de GitHub Actions (format, lint, test, build), script `format:check`, `.nvmrc` y `engines` de Node (c812b1d).
- Regla ESLint contra `TODO`/`FIXME` y `--max-warnings 0` en lint (c812b1d).
- Tests de `storage`, `dates`, `cycle`, utilidades de `PredictionCard` y de la lista de rutas (87ed2b0, 137edf2).

### Changed

- README actualizado a pnpm y Vite 8; regla de buscar helpers existentes en `CLAUDE.md` (732b2f9).
- Las tres paginas legales usan un componente `InfoPage` comun, sin cambios visibles (d5f852b).
- Las rutas con feature flag de `Routes.tsx` salen de una definicion compartida, sin cambios de rutas (d586330).
- Repo formateado con Prettier (6229d06); plan `code-health` movido a `plans/done` (62d5206).

## [0.1.0] - 2026-12-21

### Changed

- Feature usage mide acciones del usuario en vez de paginas vistas: catalogo `period.*`, `daily_log.*`, `calendar.*`, `home.*`, `prediction_card.dismiss`, `history.open_period`, `profile.save`, `settings.theme_change`, `onboarding.*`, `auth.*` y `pwa.update_*`, con `track()` donde la accion se completa; se eliminan `page.*`, `PageUsageTracker` y `toPageFeature`; test que compara el catalogo con las llamadas a `track()` (c2caab1).
- `@sito/feature-usage` pasa de la etiqueta de GitHub a la version de npm `0.1.0-alpha.4` (b3a2378).

### Added

- Documentacion inicial de proyecto en `README.md`.
- Registro historico inicial en `CHANGELOG.md`.
- Modo oscuro con preferencia `Sistema` / `Claro` / `Oscuro` guardada por dispositivo (`localStorage`, clave `period-calendar:color-theme`). Nuevo `ThemeProvider` (`src/providers/Theme`) que alterna la clase `.dark` en `<html>`, sigue los cambios del sistema en vivo y actualiza `<meta name="theme-color">`; un script inline en `index.html` aplica el tema guardado antes de montar React (sin destello claro).
- Paleta oscura en `src/styles/variables.css` con los mismos nombres de tokens (superficies neutras, marca chica/chico, colores del calendario: periodo, fertil, ovulacion, prediccion), mas los tokens `--color-on-brand` (texto sobre rellenos de marca) y `--color-text-primary` (marca usada como texto). Overrides `.dark` en `dashboard.css` para los selectores de `@sito/dashboard-app` que usan `base-light` como color de texto.
- Seccion "Apariencia" en Perfil con selector de tema (es/en); se aplica al instante, sin boton de guardar. Es independiente del perfil chica/chico.
- Comprobacion horaria de nueva version del service worker en pestañas abiertas y aviso cuando la app queda lista sin conexion.

### Changed

- Migracion de persistencia de `periods` y `daily-logs` a clientes offline basados en `IndexedDBClient` (`@sito/dashboard-app`).
- Nueva base `period-calendar-offline-db` con stores `periods` y `dailyLogs`.
- Migracion automatica inicial que combina datos legados desde `localStorage` y desde la base IndexedDB previa (`period-calendar-db`).
- Fallback operativo a `localStorage` cuando IndexedDB no esta disponible.
- Actualizacion de `@sito/dashboard-app` de `0.2.0` a `0.3.0`. Se agregan como dependencias directas sus peers `@sito/dashboard` (`0.4.2`) y `@sito/ui` (`0.10.1`), que desde `0.2.7` ya no se instalan transitivamente. Incluye el fondo corregido de cabecera/acciones de dialogos y el color legible de opciones resaltadas en temas oscuros.
- Dialogo de actualizacion de la PWA con `Dialog` + `DialogActions` de `@sito/ui`, como en notes: boton de cerrar, carga mientras se activa la nueva version y sin cierre accidental durante la actualizacion.
- El registro de periodo admite fechas futuras de inicio y fin (antes limitadas a hoy).

### Fixed

- Colores de error en formularios: se importa `@sito/dashboard-app/theme.css`, que define `input-error`, `input-label-error` e `input-helper-text-error`; sin el, borde, etiqueta y texto de ayuda no se pintaban en rojo. La etiqueta usa el rojo de error en vez del color secundario.

## [0.0.0] - 2026-04-04

### Added

- Base de aplicacion React + TypeScript + Vite.
- Navegacion principal con rutas para Home, registro de periodo, diario diario, historial y perfil.
- Persistencia local con `localStorage` para periodos, diario diario, configuracion y perfil.
- Calculo de estadisticas de ciclo y prediccion de proximo periodo.
- Soporte i18n para `es` y `en` con variantes de tema.
- Onboarding inicial y seleccion de tema visual.
