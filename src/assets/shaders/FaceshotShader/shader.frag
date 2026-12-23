precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_inTime;
uniform sampler2D u_image;

void main() {
    vec2 uv = ((gl_FragCoord.xy / u_resolution) + 0.25) / 1.5;

    float speed = u_inTime;

    vec2 orbitr = vec2(
        cos(5.0 * u_time + radians(120.0)),
        sin(5.0 * u_time + radians(120.0))
    ) * 0.025 * speed;

    vec2 orbitg = vec2(
        cos(5.0 * u_time + radians(240.0)),
        sin(5.0 * u_time + radians(240.0))
    ) * 0.025 * speed;

    vec2 orbitb = vec2(
        cos(5.0 * u_time + radians(0.0)),
        sin(5.0 * u_time + radians(0.0))
    ) * 0.025 * speed;

    float spread = cos((5.0/3.) * u_time) * 0.025 * speed;

    orbitr = mix(orbitr, vec2(cos(radians(120.0)), sin(radians(120.0))) * spread, 0.5);
    orbitg = mix(orbitg, vec2(cos(radians(240.0)), sin(radians(240.0))) * spread, 0.5);
    orbitb = mix(orbitb, vec2(cos(radians(0.0)),   sin(radians(0.0)))   * spread, 0.5);

    vec4 r = texture2D(u_image, uv + orbitr);
    vec4 g = texture2D(u_image, uv + orbitg);
    vec4 b = texture2D(u_image, uv + orbitb);

    float a = (r.a + g.a + b.a) / 3.0;

    // gl_FragColor = vec4(center, u_inTime, 1.0);
    gl_FragColor = vec4(r.r, g.g, b.b, a);
}
