import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const GREEN = [21, 62, 44];

function clean(value) {
  return String(value ?? "-")
    .replace(/[\u0000-\u001F\u007F]/g, " ");
}

function condition(value) {
  return clean(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, c => c.toUpperCase());
}

function score(value) {
  return value == null ? "-" : clean(value) + "%";
}

function createReport(title, user) {
  const doc = new jsPDF();

  doc.setFillColor(...GREEN);
  doc.rect(0, 0, 210, 36, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("AgriVision AI", 15, 16);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("INTELLIGENT AGRICULTURE", 15, 25);

  doc.setTextColor(...GREEN);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(title, 15, 49);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(70, 70, 70);

  const details = doc.splitTextToSize([
    "Prepared for: " + clean(user?.name),
    "Email: " + clean(user?.email),
    "Generated: " + new Date().toLocaleString("en-IN")
  ].join("\n"), 180);

  doc.text(details, 15, 60);

  return {
    doc,
    y: 60 + details.length * 5 + 8
  };
}

function table(doc, head, body, y) {
  autoTable(doc, {
    startY: y,
    head: [head],
    body,
    theme: "striped",
    margin: { top: 18, bottom: 20, left: 15, right: 15 },
    styles: {
      fontSize: 9,
      cellPadding: 4,
      overflow: "linebreak"
    },
    headStyles: {
      fillColor: GREEN,
      textColor: 255
    },
    alternateRowStyles: {
      fillColor: [242, 248, 242]
    }
  });

  return doc.lastAutoTable.finalY + 10;
}

function paragraph(doc, heading, content, y) {
  const lines = doc.splitTextToSize(clean(content), 180);

  if (y > 255) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(...GREEN);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(heading, 15, y);

  y += 8;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(70, 70, 70);

  for (const line of lines) {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    doc.text(line, 15, y);
    y += 5;
  }

  return y + 8;
}

function finish(doc, filename) {
  const pages = doc.getNumberOfPages();

  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(210, 225, 215);
    doc.line(15, 282, 195, 282);

    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);

    doc.text("AgriVision AI | Experimental screening", 15, 288);
    doc.text(
      "Page " + i + " of " + pages,
      195, 288, { align: "right" }
    );
  }

  doc.save(filename);
}

export function downloadDetectionPDF(result, user, filename) {
  if (!result) return;

  const { doc, y: start } = createReport(
    "Crop Detection Report", user
  );

  let y = table(doc, ["Report details", "Value"], [
    ["Scan ID", clean(result.id)],
    ["Image", clean(filename)],
    ["Selected crop", condition(result.selected_crop)],
    ["Analysis mode", condition(result.analysis_mode)],
    ["AI model", "Custom YOLO11n"],
    ["Reported detections", String(result.detections?.length || 0)]
  ], start);

  if (result.annotated_image) {
    try {
      const image = doc.getImageProperties(result.annotated_image);
      const scale = Math.min(180 / image.width, 85 / image.height);
      const width = image.width * scale;
      const height = image.height * scale;

      if (y + height > 270) {
        doc.addPage();
        y = 20;
      }

      doc.addImage(
        result.annotated_image,
        "JPEG",
        (210 - width) / 2,
        y,
        width,
        height
      );

      y += height + 10;
    } catch {
      y = paragraph(doc, "Image", "Image could not be embedded.", y);
    }
  }

  const detections = result.detections || [];

  y = table(doc, ["Detected condition", "Confidence", "Test AP50"],
    detections.length
      ? detections.map(d => [
          condition(d.label),
          score(d.confidence),
          score(d.test_ap50)
        ])
      : [["No supported condition detected", "-", "-"]],
    y
  );

  if (result.uncertain?.length) {
    y = table(doc, ["Uncertain observation", "Confidence"],
      result.uncertain.map(d => [
        condition(d.label),
        score(d.confidence)
      ]), y);
  }

  if (result.warnings?.length) {
    y = paragraph(
      doc,
      "Analysis warnings",
      result.warnings.join(" | "),
      y
    );
  }

  y = paragraph(
    doc,
    "Management guidance",
    "Inspect affected plants and consult an agricultural expert before selecting treatment. Do not apply pesticides or fungicides based only on this report.",
    y
  );

  paragraph(
    doc,
    "Important limitations",
    "This is experimental AI screening, not a confirmed diagnosis. Confidence is a model score, not diagnostic accuracy. Test AP50 measures historical model performance. No detection does not establish plant health.",
    y
  );

  finish(doc, "AgriVision-Scan-" + result.id + ".pdf");
}

export function downloadFarmPDF(user, dashboard, farms, history) {
  const { doc, y: start } = createReport(
    "Farm Summary Report", user
  );

  let y = table(doc, ["Workspace overview", "Value"], [
    ["Registered farms", String(farms.length)],
    ["Total cultivated area",
      Number(farms.reduce((sum, f) =>
        sum + Number(f.acres || 0), 0)).toFixed(2) + " acres"],
    ["Total recorded scans", clean(dashboard?.total_scans)],
    ["Recent scans included", String(history.length)],
    ["Supported crops", "5"],
    ["Model classes", "30"]
  ], start);

  y = table(doc, ["Farm", "Crop", "Location", "Acres"],
    farms.length
      ? farms.map(f => [
          clean(f.name),
          clean(f.crop),
          clean(f.location),
          clean(f.acres)
        ])
      : [["No registered farms", "-", "-", "-"]],
    y
  );

  const rows = [];

  history.forEach(scan => {
    const results = scan.results || [];

    if (!results.length) {
      rows.push([
        clean(scan.id),
        clean(scan.created_at),
        "No supported condition detected",
        "-"
      ]);
    } else {
      results.forEach(d => rows.push([
        clean(scan.id),
        clean(scan.created_at),
        condition(d.label),
        score(d.confidence)
      ]));
    }
  });

  y = table(doc, ["Scan ID", "Date", "Condition", "Confidence"],
    rows.length ? rows : [["-", "-", "No scans recorded", "-"]],
    y
  );

  paragraph(
    doc,
    "Report limitations",
    "Includes up to 100 recent saved scans from this account. Historical images are not stored. Detection results are experimental and require expert verification.",
    y
  );

  finish(doc, "AgriVision-Farm-Summary.pdf");
}
