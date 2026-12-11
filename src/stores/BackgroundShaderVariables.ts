export const states = {
    time: 0,
    mouseX: 0.5,
    mouseY: 0.5
}

if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', (e) => {
        states.mouseX = e.clientX / window.innerWidth;
        states.mouseY = 1.0 - e.clientY / window.innerHeight;
    }, { passive: true })
}
