precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

#define MAX_STEP 1000
#define SURFACE_DIST 0.001
#define MAX_DIST 1000.0

vec2 rand(vec2 co){
    return vec2(
        fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453),
        fract(cos(dot(co.yx ,vec2(8.64947,45.097))) * 43758.5453)
    )*2.0-1.0;
}

float sdfCircle(vec3 pos, vec3 center, float radius) {
    vec3 newPos = pos;
    newPos.y += sin(pos.x * 4. + u_time * 5.) * 1.;
    //newPos.x += sin(u_time);

    return length(newPos - center) - radius;
}

float mapScene(vec3 pos) {
    return sdfCircle(pos, vec3(0., -1., -5.), 1.);
}

float rayMarch(vec3 rayOrigin, vec3 rayDirection) {
    float d0 = 0.0;
    
    for(int i = 0; i < MAX_STEP; i++) {
        vec3 pos = rayOrigin + rayDirection * d0;
        float dist = mapScene(pos);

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

vec3 calcNormal(vec3 pos) {
    vec2 epsilon = vec2(SURFACE_DIST, 0.0);
    return normalize(vec3(
            mapScene(pos + epsilon.xyy) - mapScene(pos - epsilon.xyy),
            mapScene(pos + epsilon.yxy) - mapScene(pos - epsilon.yxy),
            mapScene(pos + epsilon.yyx) - mapScene(pos - epsilon.yyx)
        ));
}

void main() {
    vec2 center = ((gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y));
    vec2 mouseCenter = center.xy - ((u_mouse - 0.5) * 2.0) * 0.05;

    vec3 rayOrigin = vec3(0.,0.,0.);
    vec3 rayDirection = normalize(vec3(center, -1.));

    float dist = rayMarch(rayOrigin, rayDirection);

    vec3 col = vec3(0.);
    if (dist < MAX_DIST) {
        vec3 pos = rayOrigin + rayDirection * dist;

        vec3 normal = calcNormal(pos);
        col = normal;
    }


    gl_FragColor = vec4(col,  1.0);
}