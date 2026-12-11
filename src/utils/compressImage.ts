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

/**
 * Return a smaller copy of the image, or the original file when it is already smaller.
 * Throws when the file cannot be decoded as an image.
 */
export const compressImage = async (file: File): Promise<File> => {
    const image = await loadImage(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.drawImage(image, 0, 0, width, height);

    // some browsers cannot encode WEBP and silently return PNG: fall back to JPEG then
    let blob = await toBlob(canvas, 'image/webp');
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg');
    if (!blob || blob.size >= file.size) return file;

    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
    return new File([blob], renamed(file.name, extension), { type: blob.type, lastModified: Date.now() });
};
