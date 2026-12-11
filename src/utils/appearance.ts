import { CSSProperties } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const LEGACY_DEFAULT_IMAGE = 'background_default.jpg';

// Ready-made colors for cards and boards
export const PRESET_COLORS = [
    '#1677ff', '#13c2c2', '#52c41a', '#faad14', '#fa541c', '#eb2f96', '#722ed1', '#2f54eb',
    '#e6f4ff', '#e6fffb', '#f6ffed', '#fffbe6', '#fff2e8', '#fff0f6', '#f9f0ff', '#262626',
];

// URL of a stored goal image (decision D-018):
// - "goals/<idUser>/<hash>.webp": new storage, served at /uploads
// - "<uuid>.jpg": old images in public/images/backgroundGoal
// - "http(s)://...": already a full URL (e.g. cloud storage later)
// Old goals were saved with "background_default.jpg": treat it as "no image"
export const goalImageUrl = (fileName?: string | null): string | null => {
    if (!fileName || fileName === LEGACY_DEFAULT_IMAGE) return null;
    if (/^https?:\/\//.test(fileName)) return fileName;
    if (fileName.includes('/')) return `${BACKEND_URL}/uploads/${fileName}`;
    return `${BACKEND_URL}/images/backgroundGoal/${fileName}`;
};

const hexToRgb = (hex: string): [number, number, number] | null => {
    let value = hex.replace('#', '').trim();
    if (value.length === 3) value = value.split('').map(c => c + c).join('');
    if (value.length === 8) value = value.slice(0, 6);
    if (!/^[0-9a-f]{6}$/i.test(value)) return null;
    return [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
};

// Relative luminance (WCAG) to decide between dark and light text
export const isDarkColor = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return false;
    const [r, g, b] = rgb.map(channel => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45;
};

export interface SurfaceAppearance {
    style: CSSProperties;
    // true when text must be light (dark color or image behind it)
    darkSurface: boolean;
    hasCustomBackground: boolean;
}

// Background + text colors for a card or a board, from a color and/or an image
export const surfaceAppearance = (color?: string | null, imageFile?: string | null): SurfaceAppearance => {
    const image = goalImageUrl(imageFile);
    if (image) {
        return {
            style: {
                backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.65) 100%), url("${image}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#ffffff',
            },
            darkSurface: true,
            hasCustomBackground: true,
        };
    }
    if (color) {
        const dark = isDarkColor(color);
        return {
            style: { backgroundColor: color, color: dark ? '#ffffff' : '#1f2937' },
            darkSurface: dark,
            hasCustomBackground: true,
        };
    }
    return { style: {}, darkSurface: false, hasCustomBackground: false };
};
