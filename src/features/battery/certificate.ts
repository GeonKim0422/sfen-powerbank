import { supabase } from "@/integrations/supabase/client";
export class CertificateError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
  }
}
export async function requestCertificate(uid: string) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const response = await fetch(`/api/public/certificate?user_id=${encodeURIComponent(uid)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "same-origin",
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.headers.get("X-Certificate-Response") === "app") {
      const result = (await response.json()) as { message: string; code: string };
      throw new CertificateError(result.message, result.code);
    }
    throw new CertificateError(
      "file request failed, reload the page and try again",
      "request_failed",
    );
  }
  return response.blob();
}
export async function renderCertificate(blob: Blob, container: HTMLElement, onFirst?: () => void) {
  container.replaceChildren();
  const doc = container.ownerDocument;
  if (blob.type === "application/pdf") {
    const pdfjs = await import("pdfjs-dist");
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const task = pdfjs.getDocument({
      data: new Uint8Array(await blob.arrayBuffer()),
      ownerDocument: doc,
    });
    const pdf = await task.promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const viewport = page.getViewport({ scale: 1.4 });
      const canvas = doc.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.maxWidth = "100%";
      canvas.style.height = "auto";
      canvas.style.display = "block";
      canvas.style.margin = "0 auto 14px";
      const context = canvas.getContext("2d");
      if (!context) throw new Error("preview unavailable, use Open File or Download");
      await page.render({
        canvas,
        canvasContext: context,
        viewport,
        intent: "print",
        annotationMode: pdfjs.AnnotationMode.ENABLE_FORMS,
      }).promise;
      container.append(canvas);
      if (n === 1) onFirst?.();
    }
    return () => {
      void task.destroy();
    };
  } else {
    const image = doc.createElement("img");
    const url = URL.createObjectURL(blob);
    image.src = url;
    image.alt = "Certificate of enrollment";
    image.style.maxWidth = "100%";
    image.onload = () => onFirst?.();
    container.append(image);
    return () => URL.revokeObjectURL(url);
  }
}
