// Shrink an image in the browser before uploading it (decision D-018):
// longest side at most MAX_SIDE px, re-encoded as WEBP (JPEG if the browser cannot write WEBP).
// A 2–5MB photo usually becomes 150–400KB. The server then stores the small file.

const MAX_SIDE = 1920;
const QUALITY = 0.82;

// Largest file the user may pick (it is compressed afterwards)
export const MAX_ORIGINAL_MB = 15;
// Largest file the server accepts (multer limit in the backend)
export const MAX_UPLOAD_MB = 2;

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const loadImage = (file: File) => new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Cannot read this image')); };
    image.src = url;
});

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
    new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, QUALITY));

const renamed = (name: string, extension: string) => `${name.replace(/\.[^.]+$/, '') || 'image'}.${extension}`;

interface CompressOptions {
    // longest side of the result, in px
    maxSide?: number;
    // crop the center to a square first (profile pictures)
    square?: boolean;
}

/**
 * Return a smaller copy of the image, or the original file when it is already smaller.
 * Throws when the file cannot be decoded as an image.
 */
export const compressImage = async (file: File, { maxSide = MAX_SIDE, square = false }: CompressOptions = {}): Promise<File> => {
    const image = await loadImage(file);
    // source area: the whole image, or its centered square
    const cropSide = Math.min(image.naturalWidth, image.naturalHeight);
    const sourceWidth = square ? cropSide : image.naturalWidth;
    const sourceHeight = square ? cropSide : image.naturalHeight;
    const sourceX = (image.naturalWidth - sourceWidth) / 2;
    const sourceY = (image.naturalHeight - sourceHeight) / 2;

    const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);

    // some browsers cannot encode WEBP and silently return PNG: fall back to JPEG then
    let blob = await toBlob(canvas, 'image/webp');
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg');
    // a cropped picture must be sent even when it is not smaller (the original is not square)
    if (!blob || (!square && blob.size >= file.size)) return file;

    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
    return new File([blob], renamed(file.name, extension), { type: blob.type, lastModified: Date.now() });
};
