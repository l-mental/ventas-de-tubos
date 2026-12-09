export function formatBs(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `Bs ${safe.toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(value: number, decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('es-BO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface PipeCalculationResult {
  barrasExactas: number;
  barrasEnteras: number;
  metrosTotalesComprados: number;
  sobranteMetros: number;
  cuplasSugeridas: number;
  pegamentoSugeridoGr: number;
}

export function calculatePipeRun(
  metrosRequeridos: number,
  longitudBarraM: number,
  tramosConCurvas = 0
): PipeCalculationResult {
  const safeMeters = Math.max(0, metrosRequeridos);
  const safeBarLen = Math.max(1, longitudBarraM || 6);
  const barrasExactas = safeMeters / safeBarLen;
  const barrasEnteras = Math.ceil(barrasExactas);
  const metrosTotalesComprados = barrasEnteras * safeBarLen;
  const sobranteMetros = Math.max(0, Number((metrosTotalesComprados - safeMeters).toFixed(2)));
  const cuplasSugeridas = Math.max(0, barrasEnteras - 1 + tramosConCurvas);
  const pegamentoSugeridoGr = barrasEnteras <= 4 ? 75 : barrasEnteras <= 14 ? 175 : 850;
  return {
    barrasExactas: Number(barrasExactas.toFixed(2)),
    barrasEnteras,
    metrosTotalesComprados,
    sobranteMetros,
    cuplasSugeridas,
    pegamentoSugeridoGr,
  };
}
