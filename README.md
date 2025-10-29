# 📝 Aplicación de Notas Colaborativas

Una aplicación moderna para tomar y compartir notas en equipo, construida con Next.js 15 y Supabase.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8)

## ✨ Características

- 🔐 **Autenticación** - Registro e inicio de sesión seguro
- 🏢 **Workspaces** - Organiza notas por espacios de trabajo
- 👥 **Colaboración** - Invita miembros y comparte notas
- 📝 **Notas** - Crea, edita y organiza tus notas
- 🔒 **Permisos** - Control granular sobre quién puede ver/editar
- 🎨 **UI Moderna** - Diseño limpio y responsive con dark mode

## 🚀 Quick Start

```bash
# 1. Clonar repositorio
git clone https://github.com/FedericoSavastano/tcp_notes_app/
cd tcp-notes-app

# 2. Instalar dependencias
npm install

# 3. Iniciar Supabase local
npx supabase start

# 4. Iniciar aplicación
npm run dev

# 5. Abrir http://localhost:3000
```

## 📖 Documentación

Para instrucciones detalladas de setup, arquitectura y decisiones técnicas, ver [SUBMISSION.md](./SUBMISSION.md)

## 🛠️ Stack Tecnológico

- **Framework:** Next.js 15 (App Router)
- **Lenguaje:** TypeScript
- **Base de Datos:** PostgreSQL (via Supabase)
- **Autenticación:** Supabase Auth
- **Styling:** Tailwind CSS
- **Deployment:** Vercel-ready

## 📁 Estructura del Proyecto

```
├── app/                    # Next.js App Router
│   ├── (auth)/            # Rutas de autenticación
│   ├── dashboard/         # Dashboard
│   └── workspaces/        # Workspaces y notas
├── components/            # Componentes React
├── lib/supabase/         # Configuración Supabase
└── supabase/migrations/  # Migraciones DB
```

## 🎯 Características Principales

### Workspaces
- Crear espacios de trabajo para diferentes proyectos
- Invitar miembros con roles (Owner, Admin, Member)
- Gestionar membresía del equipo

### Notas
- CRUD completo de notas
- Editor simple y efectivo
- Compartir con miembros específicos
- Permisos de lectura/edición

### Seguridad
- Autenticación con JWT
- Protección de rutas con middleware
- Validación de permisos en servidor
- Multi-tenancy seguro

## 🤝 Contribuir

Este es un proyecto de evaluación técnica, pero sugerencias y feedback son bienvenidos.

## 📝 Licencia

MIT

---

**Desarrollado por:** Federico Savastano
**Contacto:** federicosavastano.dev@gmail.com