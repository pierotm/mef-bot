import { getAccessToken } from "../auth/keycloakAuth";
import { downloadConfiguredReports } from "../services/hogiService";
import { sendEmailWithAttachments } from "../services/gmailService";

export async function runHogiScheduledJob(): Promise<void> {
  console.log("Iniciando job HOGI (PRUEBA)");

  try {
    console.log("Obteniendo access token...");
    const accessToken = await getAccessToken();

    console.log("Descargando reportes...");
    const reports = await downloadConfiguredReports(accessToken);

    if (reports.length === 0) {
      console.log("No se descargó ningún reporte");
      return;
    }

    const to = process.env.EMAIL_RECIPIENT;
    if (!to) {
      throw new Error("Falta EMAIL_RECIPIENT en variables de entorno");
    }

    for (const report of reports) {
      const fileName = `PRUEBA_${report.name}.csv`;

      console.log(`Enviando correo con ${fileName}...`);
      await sendEmailWithAttachments(
        to,
        "PRUEBA, Reporte HOGI CSV",
        `Prueba automática de descarga HOGI.\n\nAdjunto: ${fileName}`,
        [
          {
            filename: fileName,
            mimeType: "text/csv",
            content: report.csv,
          },
        ]
      );
    }

    console.log("PRUEBA HOGI finalizada correctamente ✅");
  } catch (error) {
    console.error("Error en prueba HOGI", error);
    throw error;
  }
}


/*import { getAccessToken } from "../auth/keycloakAuth";
import { downloadConfiguredReports } from "../services/hogiService";
import { uploadFileToDrive } from "../services/driveService";
import { sendEmailWithAttachments } from "../services/gmailService";

export async function runHogiScheduledJob(): Promise<void> {
  console.log("Iniciando job HOGI");

  try {
    const now = new Date();
    const day = now.getDay(); // 0=Domingo, 6=Sábado

    // Lunes a viernes
    if (day === 0 || day === 6) {
      console.log("Hoy no es día laboral, se omite ejecución");
      return;
    }

    const hour = now.getHours();
    if (hour < 8 || hour > 20) {
      console.log("Fuera del horario configurado");
      return;
    }

    console.log("Obteniendo access token...");
    const accessToken = await getAccessToken();

    console.log("Descargando reportes...");
    const reports = await downloadConfiguredReports(accessToken);

    if (reports.length === 0) {
      console.log("No hay reportes configurados para descargar");
      return;
    }

    const to = process.env.EMAIL_RECIPIENT;
    if (!to) {
      throw new Error("Falta EMAIL_RECIPIENT en variables de entorno");
    }

    for (const report of reports) {
      const fileName = `HOGI_${report.name}_${now
        .toISOString()
        .replace(/[:.]/g, "-")}.csv`;

      console.log(`Subiendo ${fileName} a Drive...`);
      await uploadFileToDrive(
        report.csv,
        fileName,
        "text/csv"
      );

      console.log(`Enviando correo con ${fileName}...`);
      await sendEmailWithAttachments(
        to,
        `Reporte HOGI – ${report.name}`,
        `Se adjunta el reporte HOGI en formato CSV.\n\nFecha: ${now.toLocaleString(
          "es-PE"
        )}`,
        [
          {
            filename: fileName,
            mimeType: "text/csv",
            content: report.csv,
          },
        ]
      );
    }

    console.log("Job HOGI finalizado correctamente");
  } catch (error) {
    console.error("Error en job HOGI", error);
    throw error;
  }
}*/