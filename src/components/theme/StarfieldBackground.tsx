import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { startStarfield } from './starfield';

const Starfield = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        return startStarfield(canvasRef.current);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }}
        />
    );
};

// Starry sky behind the whole interface. Mounted once, at the root of the app.
const StarfieldBackground = ({ active }: { active: boolean }) =>
    active ? createPortal(<Starfield />, document.body) : null;

export default StarfieldBackground;
