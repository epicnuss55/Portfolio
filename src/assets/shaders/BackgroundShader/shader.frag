precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_scroll;

#define MAX_STEP 50
#define SURFACE_DIST 0.01
#define MAX_DIST 50.0
#define FBM_OCTAVE 2

struct SDFInfo {
    float dist;
    vec3 colour;
};
SDFInfo min(SDFInfo x, SDFInfo y) {
    if (x.dist < y.dist) return x;
    return y;
}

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

SDFInfo sdfCircle(vec3 pos, vec3 center, float radius) {
    vec3 newPos = pos - center;


    float newRadius = radius - fbm(vec2(fbm(newPos.zy + u_time), fbm(newPos.xy - u_time))) * sin(u_time) * 4.;

    return SDFInfo(length(newPos) - newRadius, 2. * fbm(vec2(fbm(newPos.zy - u_time) * 10., fbm(newPos.xy + u_time) * 10.)) * vec3(abs(sin(u_time)), abs(sin(u_time + radians(120.))), abs(sin(u_time + radians(240.)))));
}

SDFInfo sdfPlane(vec3 pos, float h) {
    vec3 newPos = pos;
    float noise = fbm(pos.xz + u_time);
    float noise2 = fbm(pos.xz - u_time);
    float heightOffset = fbm(vec2(noise, noise2));
    newPos.y += heightOffset * 0.5;
    
    vec3 colourOne = vec3(noise, noise2, 1.0);

    vec2 subdivs = floor(pos.xz);

    vec3 returningColour = colourOne * rand(subdivs).y;

    if (newPos.y - h <= 0.) {
        vec2 newUV = newPos.xy;
        //newUV.y += sin(floor(newUV.x * 40.) / 40. + u_time) * 0.1;
        float noise = fbm(newUV + u_time);
        float noise2 = fbm(newUV - u_time);
    
        vec3 colourOne = vec3(noise, noise2, 1.0);

        vec2 subdivs = floor(newUV);

        returningColour = colourOne * rand(subdivs).y;
    }

    return SDFInfo((newPos.y - h), returningColour);
}

SDFInfo mapScene(vec3 pos) {
    return min(sdfPlane(pos, 0.), sdfCircle(pos, vec3(0., 10, -20), 5.));
}

vec3 calcNormal(vec3 pos) {
    vec2 epsilon = vec2(SURFACE_DIST, 0.0);
    return normalize(vec3(
            mapScene(pos + epsilon.xyy).dist - mapScene(pos - epsilon.xyy).dist,
            mapScene(pos + epsilon.yxy).dist - mapScene(pos - epsilon.yxy).dist,
            mapScene(pos + epsilon.yyx).dist - mapScene(pos - epsilon.yyx).dist
        ));
}


float rayMarch(vec3 rayOrigin, vec3 rayDirection) {
    float d0 = 0.0;
    
    for(int i = 0; i < MAX_STEP; i++) {
        vec3 pos = rayOrigin + rayDirection * d0;
        float dist = mapScene(pos).dist;

        if (dist < SURFACE_DIST) {
            break;
        }

        d0 += dist;

        if (d0 > MAX_DIST) {
            break;
        }
    }

    return d0;
}

void main() {
    vec2 center = ((gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.y, u_resolution.x));
    vec2 mouseCenter = center.xy + ((u_mouse - 0.5) * 2.0);

    vec3 rayOrigin = vec3(center + vec2(0., u_scroll), 0);
    vec3 rayDirection = normalize(vec3(mouseCenter, -1.));

    float dist = rayMarch(rayOrigin, rayDirection);
    vec3 bgCol = vec3(fbm(mouseCenter - vec2(0, u_time * 0.5)), fbm(mouseCenter), 1.) * 0.8;
    vec3 colour = bgCol;

    vec2 starUV = mouseCenter;
    starUV.y += sin(starUV.x + u_time * 2.) * 0.1 - 0.35;

    starUV = floor(starUV * 40.) / 40.;
    colour = mix(colour, vec3(1.), max(1.- length(starUV), -0.5));

    if (dist < MAX_DIST) {
        vec3 pos = rayOrigin + rayDirection * dist;
        SDFInfo info = mapScene(pos);

        vec3 normal = calcNormal(pos);
        vec3 lightDir = normalize(vec3(1, 1, 0));
        vec3 lightCol = vec3(1.0);

        float diff = max(dot(normal, lightDir), 0.6);
        vec3 ambient = vec3(.25);
        vec3 halfVec = normalize(lightDir - rayDirection);
        float specular = pow(max(dot(normal, halfVec), 1.0), 32.0);
        colour = info.colour * (ambient + lightCol * diff) + lightCol * specular * 0.001;

    }

    gl_FragColor = vec4(colour,  1.0);
}