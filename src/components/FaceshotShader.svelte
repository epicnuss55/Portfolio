<script lang="ts">
    import vertexSource from "../assets/shaders/commonVert.vert?raw";
    import fragmentSource from "../assets/shaders/FaceshotShader/shader.frag?raw";
    import faceShot from "../assets/img/FaceshotNoBG.png";
    import { onMount } from "svelte";

    let canvas: HTMLCanvasElement;

    let states = {
        time: 0,
        PointerEnter: false,
        pointerInTime: 0,
    };

    function createShader(
        gl: WebGLRenderingContext,
        type: GLenum,
        source: string,
    ): WebGLShader | null {
        const shader = gl.createShader(type);
        if (!shader) return null;

        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error("Shader compile error:", gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }

        return shader;
    }

    onMount(() => {
        if (!canvas) return;

        canvas.addEventListener("pointerenter", () => {
            states.PointerEnter = true;
        });

        canvas.addEventListener("pointerleave", () => {
            states.PointerEnter = false;
        });

        let gl = canvas.getContext("webgl");
        if (!gl) {
            console.error("GL context not supported!");
            return;
        }

        const vShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
        const fShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

        if (!vShader || !fShader) return;

        const program = gl.createProgram();
        if (!program) return;

        gl.attachShader(program, vShader);
        gl.attachShader(program, fShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error("Program link error:", gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            return null;
        }

        gl.useProgram(program);

        const buffer = gl.createBuffer();
        if (!buffer) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
        );

        const posLoc = gl.getAttribLocation(program, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const timeLoc = gl.getUniformLocation(program, "u_time");
        const resLoc = gl.getUniformLocation(program, "u_resolution");
        const mousePosLoc = gl.getUniformLocation(program, "u_inTime");

        const image = new Image();
        const texture = gl.createTexture();
        image.src = faceShot.src;
        image.onload = () => {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);

            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                image,
            );

            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_WRAP_S,
                gl.CLAMP_TO_EDGE,
            );
            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_WRAP_T,
                gl.CLAMP_TO_EDGE,
            );
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        };

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);

        const samplerLoc = gl.getUniformLocation(program, "u_image");
        gl.uniform1i(samplerLoc, 0);

        let time = performance.now();

        let frameId: number;
        const render = (now: number) => {
            if (!canvas) return;
            gl.viewport(0, 0, canvas.width, canvas.height);
            const dt = (now - time) * 0.001;
            time = now;
            states.time += dt;
            if (states.PointerEnter) {
                states.pointerInTime += dt;
                if (states.pointerInTime > 3.0) states.pointerInTime = 3.0;
            } else {
                states.pointerInTime -= dt;
                if (states.pointerInTime < 0) states.pointerInTime = 0;
            }

            gl.uniform1f(timeLoc, states.time);
            gl.uniform2f(resLoc, canvas.width, canvas.height);
            gl.uniform1f(mousePosLoc, states.pointerInTime);
            gl.drawArrays(gl.TRIANGLES, 0, 6);

            frameId = requestAnimationFrame(render);
        };
        frameId = requestAnimationFrame(render);
    });
</script>

<canvas bind:this={canvas} id="faceshot-shader"></canvas>

<style>
    @import "../styles/global.css";
</style>