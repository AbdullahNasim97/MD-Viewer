const SCALE = 2; // Sharp enough for print

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The diagram could not be drawn.'));
    image.src = src;
  });
}

async function toPng(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const { width, height } = svg.viewBox.baseVal ?? svg.getBoundingClientRect();
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(height));
  const drawing = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);

  const canvas = document.createElement('canvas');
  canvas.width = width * SCALE;
  canvas.height = height * SCALE;
  canvas.getContext('2d')?.drawImage(drawing, 0, 0, canvas.width, canvas.height);

  const image = document.createElement('img');
  image.src = canvas.toDataURL('image/png');
  // Fits between the margins of a page
  const shrink = Math.min(1, 600 / width);
  image.setAttribute('style', `width:${Math.round(width * shrink)}px;height:${Math.round(height * shrink)}px`);
  return image;
}

/** Word cannot show SVG, so diagrams become pictures. One that cannot be drawn is left out. */
export async function replaceDiagrams(clone: HTMLElement) {
  for (const svg of clone.querySelectorAll<SVGSVGElement>('.mermaid-diagram svg')) {
    try {
      svg.closest('.mermaid-diagram')?.replaceChildren(await toPng(svg));
    } catch (err) {
      console.error('Diagram left out of the export:', err);
    }
  }
}
