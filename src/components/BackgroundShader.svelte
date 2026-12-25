<script lang="ts">
    import vertexSource from "../assets/shaders/commonVert.vert?raw";
    import fragmentSource from "../assets/shaders/BackgroundShader/shader.frag?raw";
    import { onMount } from "svelte";

    let canvas: HTMLCanvasElement;

    let states = {
        time: 0,
        mouseX: 0.5,
        mouseY: 0.5,
        clientX: 0,
        clientY: 0,
        YScrollValue: 0
    };


    function updateMouse() {
        if (isPhone()) {
            states.clientX = window.innerWidth / 2;
            states.clientY = window.innerHeight / 2;
        }
        
        states.YScrollValue = 1.- (window.scrollY / window.innerHeight)
        states.mouseX = (states.clientX) / window.innerWidth;
        states.mouseY =
            1.0 - (states.clientY) / window.innerHeight;
    }

    function updateWidthHeight() {
        let scale = Math.min(1, 1280 / Math.max(window.innerWidth, window.innerHeight));
        canvas.width = window.innerWidth * scale;
        canvas.height = window.innerHeight * scale;
    }

    function isPhone(): boolean {
        const isTouchPrimary = window.matchMedia("(pointer: coarse) and (hover: none)",).matches;
        const isSmallScreen = window.matchMedia("(max-width: 767px)").matches;

        return isTouchPrimary && isSmallScreen;
    }

    if (typeof window !== "undefined") {

        window.addEventListener(
            "pointermove",
            (e) => {
                states.clientX = e.clientX;
                states.clientY = e.clientY;
                updateMouse();
            },
            { passive: true },
        );
        window.addEventListener(
            "scroll",
            () => {
                updateMouse();
            },
            { passive: true },
        );

        window.addEventListener(
            "resize",
            () => {
                updateWidthHeight();
            }, 
            { passive: true }
        )
    }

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
        
        updateWidthHeight();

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
        const mousePosLoc = gl.getUniformLocation(program, "u_mouse");
        const scrollYLoc = gl.getUniformLocation(program, "u_scroll");

        let time = performance.now();

        let frameId: number;
        const render = (now: number) => {
            if (!canvas) return;


            gl.viewport(0, 0, canvas.width, canvas.height);
            const dt = (now - time) * 0.001;
            time = now;
            states.time += dt;
            gl.uniform1f(timeLoc, states.time);
            gl.uniform2f(resLoc, canvas.width, canvas.height);
            gl.uniform2f(mousePosLoc, states.mouseX, states.mouseY);
            gl.uniform1f(scrollYLoc, states.YScrollValue);
            gl.drawArrays(gl.TRIANGLES, 0, 6);

            frameId = requestAnimationFrame(render);
        };
        frameId = requestAnimationFrame(render);
    });
</script>

<canvas bind:this={canvas} id="bgShader"><slot/></canvas>

<style>
    @import "../styles/global.css";
</style>