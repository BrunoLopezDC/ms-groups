import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  async getGrupos() {
    return this.appService.getGrupos();
  }

  @Get(':id')
  async getGrupoById(@Param('id') id: string) {
    return this.appService.getGroupById(Number(id));
  }

  @Post()
  async crearGrupo(@Body() body: any) {
    return this.appService.crearGrupo(body.nombre, body.descripcion);
  }

  // ==========================================
  // NUEVAS RUTAS
  // ==========================================
  @Put(':id')
  async editarGrupo(@Param('id') id: string, @Body() body: any) {
    // Convertimos el ID de string a número para Drizzle
    return this.appService.editarGrupo(Number(id), body.nombre, body.descripcion);
  }

  @Delete(':id')
  async eliminarGrupo(@Param('id') id: string) {
    return this.appService.eliminarGrupo(Number(id));
  }

  @Get(':id/members')
  async getMiembros(@Param('id') id: string) {
    return this.appService.getMiembros(Number(id));
  }

  @Post(':id/members')
  async añadirMiembro(@Param('id') id: string, @Body() body: { idUsuario: number }) {
    return this.appService.añadirMiembro(Number(id), body.idUsuario);
  }

  @Delete(':id/members/:idUsuario')
  async eliminarMiembro(@Param('id') id: string, @Param('idUsuario') idUsuario: string) {
    return this.appService.eliminarMiembro(Number(id), Number(idUsuario));
  }
}