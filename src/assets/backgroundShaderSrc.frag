precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

void main() {
    vec2 center = (((gl_FragCoord.xy / u_resolution) - 0.5) * 2.0);
    vec2 mouseCenter = center.xy - ((u_mouse - 0.5) * 2.0) * 0.1;

    gl_FragColor = vec4(mouseCenter, 0.0, 1.0);
}