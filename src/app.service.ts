import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { DATABASE_CONNECTION } from './db/database.module';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './db/schema';
import { eq, and } from 'drizzle-orm'; // <-- Importamos 'eq' para los WHERE

@Injectable()
export class AppService {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  async getGrupos() {
    return await this.db.select().from(schema.catalogoGrupos);
  }

  async crearGrupo(nombre: string, descripcion: string) {
    try {
      const nuevoGrupo = await this.db.insert(schema.catalogoGrupos).values({
        nombreGrupo: nombre,
        descripcion: descripcion,
      }).returning();
      
      return { mensaje: 'Grupo creado exitosamente', grupo: nuevoGrupo[0] };
    } catch (error) {
      throw new BadRequestException('Error al crear el grupo. Es posible que el nombre ya exista.');
    }
  }

  // ==========================================
  // NUEVO: EDITAR GRUPO
  // ==========================================
  async editarGrupo(id: number, nombre: string, descripcion: string) {
    try {
      const grupoActualizado = await this.db.update(schema.catalogoGrupos)
        .set({ 
          nombreGrupo: nombre, 
          descripcion: descripcion,
          fechaActualizacion: new Date() // Actualizamos la estampa de tiempo
        })
        .where(eq(schema.catalogoGrupos.idGrupo, id))
        .returning();

      if (grupoActualizado.length === 0) throw new NotFoundException('Grupo no encontrado');

      return { mensaje: 'Grupo actualizado exitosamente', grupo: grupoActualizado[0] };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al actualizar. Verifica los datos.');
    }
  }

  // ==========================================
  // NUEVO: ELIMINAR GRUPO
  // ==========================================
  async eliminarGrupo(id: number) {
    const grupoEliminado = await this.db.delete(schema.catalogoGrupos)
      .where(eq(schema.catalogoGrupos.idGrupo, id))
      .returning();

    if (grupoEliminado.length === 0) throw new NotFoundException('Grupo no encontrado');

    return { mensaje: 'Grupo eliminado exitosamente', grupo: grupoEliminado[0] };
  }
  // ==========================================
  // NUEVO: OBTENER UN SOLO GRUPO
  // ==========================================
  async getGroupById(id: number) {
  const result = await this.db.query.catalogoGrupos.findFirst({
    where: eq(schema.catalogoGrupos.idGrupo, id),
    with: {
      // Aquí le decimos que traiga los miembros a través de la tabla intermedia
      miembros: {
        with: {
          usuario: true // Trae los datos del usuario (nombre, correo, etc.)
        }
      }
    },
  });

  if (!result) throw new NotFoundException('Grupo no encontrado');
  return result;
}
// Agrega estas funciones a tu AppService en el ms-groups
async getMiembros(idGrupo: number) {
  return await this.db.select()
    .from(schema.asignacionesGruposUsuario)
    .where(eq(schema.asignacionesGruposUsuario.idGrupo, idGrupo));
}

async añadirMiembro(idGrupo: number, idUsuario: number) {
  return await this.db.insert(schema.asignacionesGruposUsuario).values({
    idGrupo,
    idUsuario
  }).returning();
}

async eliminarMiembro(idGrupo: number, idUsuario: number) {
  return await this.db.delete(schema.asignacionesGruposUsuario)
    .where(
      and(
        eq(schema.asignacionesGruposUsuario.idGrupo, idGrupo),
        eq(schema.asignacionesGruposUsuario.idUsuario, idUsuario)
      )
    ).returning();
}
  
}