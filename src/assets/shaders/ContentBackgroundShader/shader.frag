precision lowp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

#define FBM_OCTAVE 2

vec2 rand(vec2 co){
    return vec2(
        fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453),
        fract(cos(dot(co.yx ,vec2(8.64947,45.097))) * 43758.5453)
    )*2.0-1.0;
}

float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.);

    vec2 rotPos = p;

    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));

    for(int i = 0; i < FBM_OCTAVE; i++) {
        value += a * valueNoise(p);
        rotPos = rot * rotPos * 2.0 + shift;
        a *= 0.5;
    }

    return value;
}

vec3 colour(vec2 uv) {
    vec2 newUV = uv;
    
    newUV.y += sin(floor(newUV.x * 40.) / 40. + u_time) * 0.1;
    float noise = fbm(newUV + u_time);
    float noise2 = fbm(newUV - u_time);
    
    vec3 colourOne = vec3(noise, noise2, 1.0);

    vec2 subdivs = floor(newUV * 2.);

    vec3 returningColour = colourOne * rand(subdivs).y;

    return returningColour;
}

void main() {
    vec2 center = ((gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.y, u_resolution.x));
    vec2 mouseCenter = center.xy + ((u_mouse - 0.5) * 2.0);

    gl_FragColor = vec4(colour(vec2(center.x, mouseCenter.y)), 1.0);
}