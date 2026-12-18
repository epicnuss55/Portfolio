precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

#define MAX_STEP 100
#define SURFACE_DIST 0.001
#define MAX_DIST 100.0

struct SDFInfo {
    float dist;
    vec3 colour;
};

SDFInfo min(SDFInfo x, SDFInfo y) {
    if (x.dist < y.dist) {
        return x;
    }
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

SDFInfo sdfCircle(vec3 pos, vec3 center, float radius) {
    vec3 newPos = pos - center;
    //newPos.x += sin(u_time);
    //vec3 cell = mod(newPos, 4.0) - 2.0;
    return SDFInfo(length(newPos) - radius, vec3(1.0, 1.0, 0.0));
}

SDFInfo sdfWorm(vec3 pos, vec3 center, float radius) {
    vec3 newPos = pos;
    newPos.y += sin(pos.x / 2. + u_time * 5.) * 0.9;
    newPos.x /= 10.;
    return SDFInfo(length(newPos - center) - radius, vec3(1.0, 0.04, 0.92));

}

SDFInfo sdfPlane(vec3 pos, float h) {
    vec3 newPos = pos;
    newPos.y += valueNoise(pos.xz);

    return SDFInfo((newPos.y - h), vec3(0.09, 0.53, 0.24) * valueNoise(pos.xz * 10.));
}

SDFInfo mapScene(vec3 pos) {
    return min(sdfWorm(pos, vec3(0, 0, -10), 1.),
        min(sdfPlane(pos, -0.5), sdfCircle(pos, vec3(10, 10, -10), 1.))
    );
    // return sdfCircle(pos, vec3(0., -0., -0.), 1.);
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
    vec2 center = ((gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y);
    vec2 mouseCenter = center.xy + ((u_mouse - 0.5) * 2.0) * 0.05;

    vec3 rayOrigin = vec3(center + vec2(0, 1.), 0);
    vec3 rayDirection = normalize(vec3(mouseCenter, -1.));

    float dist = rayMarch(rayOrigin, rayDirection);

    vec3 col = vec3(125./255., 199./255., 255./255.);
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
        col = info.colour * (ambient + lightCol * diff) + lightCol * specular * 0.10;

        // col = normal;
    }


    gl_FragColor = vec4(col,  1.0);
}