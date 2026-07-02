import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from "../images/logo.png";

const InvoiceGenerator = async (commande) => {
  const doc = new jsPDF("p", "mm", "a4");

  // ============================
  // Charger le logo
  // ============================
  const loadImage = () =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.src = logo;

      img.onload = () => resolve(img);
      img.onerror = reject;
    });

  try {
    const img = await loadImage();

    doc.addImage(img, "PNG", 15, 10, 35, 35);
  } catch (e) {
    console.warn("Impossible de charger le logo.");
  }

  // ============================
  // En-tête
  // ============================

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(30, 80, 180);
  doc.text("MAZASTOCK", 105, 20, { align: "center" });

  

  doc.setDrawColor(30, 80, 180);
  doc.setLineWidth(0.5);
  doc.line(15, 45, 195, 45);

  // ============================
  // FACTURE
  // ============================

  doc.setTextColor(0);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");

  doc.text("FACTURE", 105, 55, {
    align: "center",
  });

  // ============================
  // Informations Facture
  // ============================

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");

  doc.text(`Facture N° : ${commande.id}`, 15, 70);

  doc.text(
    `Date : ${new Date(
      commande.created_at
    ).toLocaleDateString("fr-FR")}`,
    15,
    78
  );

  doc.text(`Etat : ${commande.etat}`, 15, 86);

  // ============================
  // Client
  // ============================

  doc.setFillColor(235, 242, 255);

  doc.rect(120, 63, 75, 48, "F");

  doc.setFont("helvetica", "bold");

  doc.text("CLIENT", 125, 72);

  doc.setFont("helvetica", "normal");

  doc.text(
    `${commande.client.nom} ${commande.client.prenom}`,
    125,
    80
  );

  doc.text(
    `Email : ${commande.client.email || "-"}`,
    125,
    88
  );

  doc.text(
    `Tél : ${commande.client.telephone || "-"}`,
    125,
    96
  );

  doc.text(
    `Adresse : ${commande.client.adresse || "-"}`,
    125,
    104
  );

  // ============================
  // Produits
  // ============================

  const body = commande.details.map((item) => [
    item.produit.nom,
    item.quantite,
    `${Number(item.prix).toFixed(2)} MAD`,
    `${(item.quantite * item.prix).toFixed(2)} MAD`,
  ]);

  autoTable(doc, {
    startY: 120,

    head: [
      [
        "Produit",
        "Quantité",
        "Prix Unitaire",
        "Total",
      ],
    ],

    body,

    theme: "grid",

    styles: {
      fontSize: 10,
      halign: "center",
      valign: "middle",
    },

    headStyles: {
      fillColor: [30, 80, 180],
      textColor: 255,
      halign: "center",
    },
  });

  // ============================
  // Total
  // ============================

  const total = commande.details.reduce(
    (sum, item) =>
      sum + Number(item.quantite) * Number(item.prix),
    0
  );

  let finalY =
    (doc.lastAutoTable?.finalY ||
      doc.previousAutoTable?.finalY ||
      120) + 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);

  doc.text(
    `TOTAL : ${total.toFixed(2)} MAD`,
    195,
    finalY,
    {
      align: "right",
    }
  );

  // ============================
  // Paiement
  // ============================

  finalY += 12;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  doc.text(
    `Méthode de paiement : ${
      commande.paiement?.methode || "-"
    }`,
    15,
    finalY
  );

  finalY += 8;

  doc.text(
    `Montant payé : ${
      commande.paiement?.total || total.toFixed(2)
    } MAD`,
    15,
    finalY
  );

  // ============================
  // Footer
  // ============================

  finalY += 20;

  doc.setDrawColor(180);
  doc.line(15, finalY, 195, finalY);

  finalY += 10;

  doc.setFont("helvetica", "italic");
  doc.setTextColor(100);

  doc.text(
    "Merci pour votre confiance.",
    105,
    finalY,
    {
      align: "center",
    }
  );

  finalY += 8;

  doc.text(
    "MAZASTOCK",
    105,
    finalY,
    {
      align: "center",
    }
  );

  // ============================
  // Télécharger
  // ============================

  doc.save(`Facture_${commande.id}.pdf`);
};

export default InvoiceGenerator;