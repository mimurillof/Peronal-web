# Personal Web Portfolio

Portfolio estático con arquitectura desacoplada por capas: interfaz (HTML/CSS), comportamiento (JS) y contenido (JSON).

## 1) Arquitectura del proyecto

### 1.1 Estructura de carpetas

- `index.html`: home/dashboard principal.
- `pages/`: vistas internas.
  - `system_exploration.html`
  - `omni_dashboard.html`
  - `visor_blog.html`
  - `technology_traditions.html`
  - `contacto.html`
- `data/`: fuente de verdad para contenido dinámico.
  - `projects.json`
  - `content.json`
  - `contact-content.json`
- `js/`: lógica de render y scripts compartidos.
  - `project-renderer.js`
  - `blog-renderer.js`
  - `contact-renderer.js`
  - `sidebar.js`
  - `tailwind.config.js`
- `css/`
  - `style.css`
- `assets/icons/`
  - `favicon.svg`
- Archivos de despliegue:
  - `404.html`
  - `robots.txt`
  - `sitemap.xml`
  - `site.webmanifest`

### 1.2 Patrón de render dinámico

El proyecto usa páginas plantilla + datos JSON:

- `pages/visor_blog.html` + `js/blog-renderer.js` + `data/content.json`
- `pages/omni_dashboard.html` + `js/project-renderer.js` + `data/projects.json`
- `pages/contacto.html` + `js/contact-renderer.js` + `data/contact-content.json`

Ventaja: para agregar/editar contenido no se crean nuevas vistas, solo se actualizan entradas en JSON.

## 2) Desarrollo local

En la raíz del proyecto:

```powershell
python -m http.server 5173
```

Abrir:

- `http://localhost:5173/index.html`

## 3) Gestión de contenido

### 3.1 Blogs

- Editar `data/content.json`.
- Enlaces de acceso recomendados desde home:
  - `pages/visor_blog.html?id=<blog-id>`

### 3.2 Proyectos (System Exploration / Omni)

- Editar `data/projects.json`.
- Enlaces recomendados:
  - `pages/omni_dashboard.html?id=<project-id>`

### 3.3 Contacto

- Editar `data/contact-content.json`.
- Acceso recomendado:
  - `pages/contacto.html?id=comms-hub`

## 4) Estándares técnicos

- Todas las páginas usan Tailwind vía CDN y configuración compartida en `js/tailwind.config.js`.
- No se hardcodea contenido dinámico dentro de plantillas donde ya existe renderer.
- Mantener rutas relativas coherentes:
  - Desde raíz (`index.html`): `pages/...`
  - Desde `pages/`: `../css/...`, `../js/...`, `../assets/...`, `../data/...`

## 5) SEO y predeploy

Implementado:

- Meta básicos (`description`, `robots`, `theme-color`) en páginas principales.
- Open Graph básico (`og:title`, `og:description`, `og:type`).
- Favicon SVG y web manifest.
- `404.html` para hostings estáticos.
- `robots.txt` y `sitemap.xml`.

## 6) Despliegue

Compatible con hosting estático (GitHub Pages, Netlify, Vercel Static, Azure Static Web Apps, etc.).

Checklist mínima de release:

1. Validar navegación completa desde `index.html`.
2. Verificar respuestas 200 para:
   - páginas (`/pages/...`)
   - datos (`/data/...`)
   - scripts (`/js/...`)
3. Revisar `robots.txt` y `sitemap.xml` con dominio final.
4. Confirmar `404.html` en producción.

## 7) Mantenimiento recomendado

- Si agregas nuevas secciones dinámicas, replicar patrón `page + renderer + json`.
- Mantener el JSON limpio y versionado por bloques lógicos (`header`, `hero`, `sections`, etc.).
- Evitar duplicación de estilos: priorizar `css/style.css` y configuración compartida de Tailwind.
