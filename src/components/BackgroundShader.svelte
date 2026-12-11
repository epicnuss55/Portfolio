<script lang="ts">
    import vertexSource from "../assets/backgroundShaderSrc.vert?raw";
    import fragmentSource from "../assets/backgroundShaderSrc.frag?raw";
    import { states } from "../stores/BackgroundShaderVariables";
    import { onMount } from "svelte";

    let canvas: HTMLCanvasElement;
    

    function createShader(gl: WebGLRenderingContext, type: GLenum, source: string): WebGLShader | null {
		const shader = gl.createShader(type);
		if (!shader) return null;

		gl.shaderSource(shader, source);
		gl.compileShader(shader);

		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
			console.error('Shader compile error:', gl.getShaderInfoLog(shader));
			gl.deleteShader(shader);
			return null;
		}

		return shader;
	}

    onMount(() => {
        if (!canvas) return;

        let gl = canvas.getContext("webgl");
        if (!gl) {
            console.error("GL context not supported!")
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
            console.error('Program link error:', gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            return null;
        }

        gl.useProgram(program);

        const buffer = gl.createBuffer();
        if (!buffer) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
		);

		const posLoc = gl.getAttribLocation(program, 'a_position');
		gl.enableVertexAttribArray(posLoc);
		gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);


		const timeLoc = gl.getUniformLocation(program, 'u_time');
		const resLoc = gl.getUniformLocation(program, 'u_resolution');
        const mousePosLoc = gl.getUniformLocation(program, 'u_mouse');

        let time = performance.now();

		let frameId: number;
		const render = (now: number) => {
			if (!canvas) return;
			gl.viewport(0, 0, canvas.width, canvas.height);
            states.time += (now - time) * 0.001;
			gl.uniform1f(timeLoc, states.time);
			gl.uniform2f(resLoc, canvas.width, canvas.height);
            gl.uniform2f(mousePosLoc, states.mouseX, states.mouseY);
			gl.drawArrays(gl.TRIANGLES, 0, 6);

			frameId = requestAnimationFrame(render);
            
		};
		frameId = requestAnimationFrame(render);
    })
</script>

<canvas bind:this={canvas} id="bg-shader"></canvas>