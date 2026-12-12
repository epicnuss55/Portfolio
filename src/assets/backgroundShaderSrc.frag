precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

void main() {
    // Normalize pixel coordinates from 0.0 to 1.0
    vec2 uv = gl_FragCoord.xy / u_resolution;

    uv -= u_mouse;

    gl_FragColor = vec4(uv, 0.0, 1.0);
}