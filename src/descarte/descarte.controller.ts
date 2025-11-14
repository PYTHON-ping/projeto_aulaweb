import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { DescarteService } from './descarte.service';
import { DescartePonto, RegistroDescarte } from './descarte.model';

@Controller('descarte')
export class DescarteController {
  constructor(private readonly descarteService: DescarteService) {}

  @Post('ponto')
  criarPonto(@Body() body: Omit<DescartePonto, 'id'>) {
    return this.descarteService.criarPonto(body);
  }

  @Post('registro')
  registrar(@Body() body: Omit<RegistroDescarte, 'id' | 'data'>) {
    return this.descarteService.registrarDescarte(body);
  }

  @Get('historico')
  consultar(@Query() query: any) {
    return this.descarteService.consultar({
      pontoId: query.pontoId ? Number(query.pontoId) : undefined,
      tipoResiduo: query.tipoResiduo,
      usuario: query.usuario,
    });
  }

  @Get('relatorio')
  relatorio() {
    return this.descarteService.relatorio();
  }
}
