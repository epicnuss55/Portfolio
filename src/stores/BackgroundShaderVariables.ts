export const states = {
    time: 0,
    mouseX: 0.5,
    mouseY: 0.5
}

let clientX = 0;
let clientY = 0;

function updateMouse() {
    states.mouseX = (clientX + window.scrollX) / window.innerWidth;
    states.mouseY = 1.0 - ((clientY - window.scrollY) / window.innerHeight);

}

if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', (e) => {
        clientX = e.clientX;
        clientY = e.clientY;

        updateMouse();
    }, { passive: true });

    window.addEventListener('scroll', (e) => {
        updateMouse();
    }, {passive: true });
}
