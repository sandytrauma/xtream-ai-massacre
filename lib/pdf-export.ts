import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const exportToPDF = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#000000",
    logging: false,
    onclone: (clonedDoc) => {
      const clonedElement = clonedDoc.getElementById(elementId);
      if (clonedElement) {
        // 1. Expand container so nothing is cut off
        clonedElement.style.height = "auto";
        clonedElement.style.overflow = "visible";
        
        // 2. CRITICAL: Sanitize all colors to prevent "lab" error
        const elements = clonedElement.getElementsByTagName("*");
        for (const el of Array.from(elements) as HTMLElement[]) {
          const style = window.getComputedStyle(el);
          
          // Check for 'lab' or 'oklch' in color and background
          if (style.color.includes("lab") || style.color.includes("oklch")) {
            el.style.color = "#f4f4f5"; // Fallback to zinc-100
          }
          if (style.backgroundColor.includes("lab") || style.backgroundColor.includes("oklch")) {
            // Keep backgrounds transparent or hex-coded
            if (el.classList.contains('bg-[#06b6d4]/5')) el.style.backgroundColor = "rgba(6, 182, 212, 0.05)";
            else if (el.classList.contains('bg-[#d946ef]/5')) el.style.backgroundColor = "rgba(217, 70, 239, 0.05)";
            else el.style.backgroundColor = "transparent";
          }
          // Fix borders
          if (style.borderColor.includes("lab") || style.borderColor.includes("oklch")) {
            el.style.borderColor = "#27272a"; // zinc-800
          }
        }
      }
    },
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");
  
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(imgData);
  const canvasImageHeight = (imgProps.height * pdfWidth) / imgProps.width;
  
  let heightLeft = canvasImageHeight;
  let position = 0;

  // Render first page
  pdf.addImage(imgData, "PNG", 0, position, pdfWidth, canvasImageHeight);
  heightLeft -= pdfHeight;

  // Render subsequent pages for long conversations
  while (heightLeft > 0) {
    position = heightLeft - canvasImageHeight;
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, canvasImageHeight);
    heightLeft -= pdfHeight;
  }

  pdf.save(`${filename.replace(/\s+/g, "_")}_Dossier.pdf`);
};