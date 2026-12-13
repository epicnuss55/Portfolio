precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

vec2 rand(vec2 co){
    return vec2(
        fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453),
        fract(cos(dot(co.yx ,vec2(8.64947,45.097))) * 43758.5453)
    )*2.0-1.0;
}

float sdfCircle(vec2 point, vec2 uv, float r) {
    return length(point - uv) - r;
}



void main() {
    vec2 center = ((gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y));
    vec2 mouseCenter = center.xy - ((u_mouse - 0.5) * 2.0) * 0.05;

    vec3 close = vec3(0.365, 0.431, 0.49);
    vec3 far = vec3(0.114, 0.184, 0.251);

    vec3 color = mix(close, far, length(mouseCenter));

    vec2 changingUV = mouseCenter;

    for(int i = 0; i < 50; i++) {
        if (mod(floor(changingUV.x * 50.), 50.) == float(i)) {
            changingUV.y += sin(u_time + radians(float(i) * (360./50.))) * (1./50.);
        }
    }
    //changingUV.x += sin(u_time);

    float xID = changingUV.x * 50.;
    float yID = changingUV.y * 50.;

    //changingUV.y += u_time / 50.;

    vec2 repeating = fract(changingUV * 50.);
    //repeating.x += sin(u_time);

    float circleRad = 0.3;
    for(int i = 0; i < 20; i++) {
        if (mod(floor(xID), 20.) == float(i)) {
            circleRad += sin(u_time * 2. + radians(float(i) * (360./20.))) * 0.2;
        }
    }
    //if (mod(floor(yID), 3.) == 0.) {
      //  circleRad += cos(u_time * 2.) * 0.1;
    //}

    vec2 circlePos = vec2(0.5);

    if (sdfCircle(circlePos, repeating, circleRad) < 0.001 && mod(floor(xID), 4.) == 0. && mod(floor(yID), 8.) == 0.) {
        
        vec3 circleCol = vec3((1. - length(circlePos - repeating)) - (1. - circleRad)) * 5.;
        vec3 colour = vec3(0.42, 1.0, 1.0);
        color = circleCol * colour + color;
    }

    gl_FragColor = vec4(color,  1.0);
}