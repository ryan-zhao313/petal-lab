const PICTURE_SIZE_PX = 1200;
const BACKGROUND = '#f4f0e8';

/** Draws an svg onto a canvas and downloads it as a PNG. Nothing leaves the browser. */
export async function savePicture(svg: SVGSVGElement, fileName: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(PICTURE_SIZE_PX));
  copy.setAttribute('height', String(PICTURE_SIZE_PX));

  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();

  const canvas = document.createElement('canvas');
  canvas.width = PICTURE_SIZE_PX;
  canvas.height = PICTURE_SIZE_PX;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw pictures');
  context.fillStyle = BACKGROUND;
  context.fillRect(0, 0, PICTURE_SIZE_PX, PICTURE_SIZE_PX);
  context.drawImage(image, 0, 0);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = fileName;
  link.click();
}
