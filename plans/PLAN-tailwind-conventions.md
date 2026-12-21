# Convenciones de Tailwind

Estado: **planificado, sin implementar** (decidido el 2026-12-02 en la sesión de habbit-tracker).

Reglas nuevas en `../ARCHITECTURE_RULES.md` §5 (clases semánticas con `@apply`, tokens, Tailwind v4,
`prettier-plugin-tailwindcss`). Léelas antes de empezar.

## Decisión (2026-12-02): clases semánticas

- Tailwind se usa a través de **clases semánticas** con `@apply` en un `styles.css` junto al
  componente (`className="habit-card"`), no con listas de utilidades en el JSX.
- Nombres tipo BEM con el prefijo del componente: `habit-card`, `habit-card__title`,
  `habit-card--done`. Cada `styles.css` empieza con `@reference` al CSS del tema.
- Utilidades sueltas en el JSX: pasarlas a clases semánticas al tocar el componente.
  Nada de migraciones de golpe.

## Auditoría (2026-12-02)

Tailwind 4, tokens en `@theme`. CLAUDE.md no indica la versión. Sin plugin de Prettier ni `clsx`.
`@apply`: 161 usos; valores arbitrarios en CSS: 17.

## Tareas

- [ ] Indicar en CLAUDE.md: Tailwind CSS 4 (CSS-first, `@theme`, sin `tailwind.config`).
- [ ] Añadir `prettier-plugin-tailwindcss` (último en `plugins`, con `tailwindStylesheet`
      apuntando al CSS con `@import "tailwindcss"`), formatear (también ordena `@apply`) y comprobar lint + build.
- [ ] Variantes con clases modificadoras (`--done`) y `clsx`, o con `data-*`/`aria-*` en el CSS.
- [ ] Revisar que los nombres de clase sigan el formato BEM con prefijo del componente.
