import { Injectable } from '@nestjs/common';
import { DescartePonto, RegistroDescarte } from './descarte.model';

@Injectable()
export class DescarteService {
  private pontos: DescartePonto[] = [];
  private registros: RegistroDescarte[] = [];

  private pontoIdCounter = 1;
  private registroIdCounter = 1;

  criarPonto(data: Omit<DescartePonto, 'id'>) {
    const novo = { ...data, id: this.pontoIdCounter++ };
    this.pontos.push(novo);
    return novo;
  }

  registrarDescarte(data: Omit<RegistroDescarte, 'id' | 'data'>) {
    const registro = {
      ...data,
      id: this.registroIdCounter++,
      data: new Date(),
    };
    this.registros.push(registro);
    return registro;
  }

  consultar(filtros: Partial<RegistroDescarte>) {
    return this.registros.filter(r => {
      return (
        (!filtros.pontoId || r.pontoId === filtros.pontoId) &&
        (!filtros.tipoResiduo || r.tipoResiduo === filtros.tipoResiduo) &&
        (!filtros.usuario || r.usuario === filtros.usuario)
      );
    });
  }

  relatorio() {
    if (this.registros.length === 0) {
      return {
        mensagem: 'Nenhum dado registrado ainda.',
      };
    }

    
    const contagemPorPonto = this.registros.reduce((acc, r) => {
      acc[r.pontoId] = (acc[r.pontoId] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const pontoMaisMovimentoId = Object.entries(contagemPorPonto)
      .sort((a, b) => b[1] - a[1])[0][0];

    const pontoMaisMovimento = this.pontos.find(p => p.id === Number(pontoMaisMovimentoId));

    
    const contagemPorResiduo = this.registros.reduce((acc, r) => {
      acc[r.tipoResiduo] = (acc[r.tipoResiduo] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const tipoMaisDescartado = Object.entries(contagemPorResiduo)
      .sort((a, b) => b[1] - a[1])[0][0];

    
    const hoje = new Date();
    const ultimos30 = this.registros.filter(r => {
      const diff = (hoje.getTime() - r.data.getTime()) / (1000 * 3600 * 24);
      return diff <= 30;
    });

    const mediaPorDia = (ultimos30.length / 30).toFixed(2);

    
    const totalUsuarios = new Set(this.registros.map(r => r.usuario)).size;

    
    const ultimos60 = this.registros.filter(r => {
      const diff = (hoje.getTime() - r.data.getTime()) / (1000 * 3600 * 24);
      return diff <= 60;
    });

    const mesAtual = ultimos30.length;
    const mesAnterior = ultimos60.length - ultimos30.length;

    const crescimento =
      mesAnterior === 0
        ? 100
        : ((mesAtual - mesAnterior) / mesAnterior) * 100;

    return {
      pontoComMaisRegistros: pontoMaisMovimento?.nome || 'N/A',
      tipoResiduoMaisDescartado: tipoMaisDescartado,
      mediaDescartesUltimos30Dias: mediaPorDia,
      totalUsuarios,
      totalPontos: this.pontos.length,
      crescimentoPercentual: parseFloat(crescimento.toFixed(2)),
    };
  }
}
