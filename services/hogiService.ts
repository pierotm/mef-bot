import axios from "axios";

export type HogiReport = {
  name: string;
  csv: Buffer;
};

export async function downloadConfiguredReports(
  accessToken: string
): Promise<HogiReport[]> {

  const REPORTS = [
    {
      name: "SIAF_PROVEEDOR_DETALLE_2025_11",
      url: "https://apps.mef.gob.pe/v1/siaf-services/hogi/csv-hg-siaf-proveedor-detalle",
      params: {
        anoEje: "2025",
        mes: "11", // Noviembre
      },
    },
  ];

  const results: HogiReport[] = [];

  for (const report of REPORTS) {
    console.log(`Descargando ${report.name}`);

    const response = await axios.get<ArrayBuffer>(report.url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "text/csv",
      },
      params: report.params,
      responseType: "arraybuffer", // CLAVE
      decompress: true,            // Maneja gzip automáticamente
      timeout: 60_000,             // Previene cuelgues
    });

    const csvBuffer = Buffer.from(response.data);

    console.log(`${report.name} descargado (${csvBuffer.length} bytes)`);

    results.push({
      name: report.name,
      csv: csvBuffer,
    });
  }

  return results;
}
