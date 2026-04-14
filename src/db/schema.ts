import { pgSchema, bigserial, varchar, text, boolean, timestamp, bigint, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm'; // <-- Importación necesaria para las relaciones

// Definimos el esquema
export const seguridadSchema = pgSchema('seguridad');

// ==========================================
// 1. TABLAS
// ==========================================

export const catalogoGrupos = seguridadSchema.table('catalogo_grupos', {
  idGrupo: bigserial('id_grupo', { mode: 'number' }).primaryKey(),
  nombreGrupo: varchar('nombre_grupo', { length: 100 }).notNull().unique(),
  descripcion: text('descripcion'),
  estaActivo: boolean('esta_activo').notNull().default(true),
  fechaCreacion: timestamp('fecha_creacion', { withTimezone: true }).notNull().defaultNow(),
  fechaActualizacion: timestamp('fecha_actualizacion', { withTimezone: true }).notNull().defaultNow(),
});

// Agregamos una versión simplificada de la tabla de usuarios
// Solo necesitamos las columnas que el frontend va a pintar
export const usuariosSistema = seguridadSchema.table('usuarios_sistema', {
  idUsuario: bigserial('id_usuario', { mode: 'number' }).primaryKey(),
  correoElectronico: varchar('correo_electronico', { length: 150 }).notNull(),
  nombreCompleto: varchar('nombre_completo', { length: 120 }).notNull(),
  departamento: varchar('departamento', { length: 80 }),
});

export const asignacionesGruposUsuario = seguridadSchema.table('asignaciones_grupos_usuario', {
  idUsuario: bigint('id_usuario', { mode: 'number' }).notNull(),
  idGrupo: bigint('id_grupo', { mode: 'number' }).notNull(),
  fechaAsignacion: timestamp('fecha_asignacion', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  primaryKey({ columns: [t.idUsuario, t.idGrupo] })
]);

// ==========================================
// 2. RELACIONES (El secreto del JOIN)
// ==========================================

export const catalogoGruposRelations = relations(catalogoGrupos, ({ many }) => ({
  miembros: many(asignacionesGruposUsuario),
}));

export const usuariosSistemaRelations = relations(usuariosSistema, ({ many }) => ({
  gruposAsignados: many(asignacionesGruposUsuario),
}));

export const asignacionesGruposUsuarioRelations = relations(asignacionesGruposUsuario, ({ one }) => ({
  grupo: one(catalogoGrupos, {
    fields: [asignacionesGruposUsuario.idGrupo],
    references: [catalogoGrupos.idGrupo],
  }),
  usuario: one(usuariosSistema, {
    fields: [asignacionesGruposUsuario.idUsuario],
    references: [usuariosSistema.idUsuario],
  }),
}));