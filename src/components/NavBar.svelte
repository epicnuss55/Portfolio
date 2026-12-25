<script lang="ts">
    import { onMount } from "svelte";

    let anchorElements : (HTMLAnchorElement | null)[] = [];

    function updateActiveStatus() {
        anchorElements.forEach(anchor => {
            if (anchor) {
                console.log(document.location.pathname.split("/")[1])
                console.log(anchor.pathname.split("/")[1])
                console.log()
                anchor.classList.toggle("active", document.location.pathname.split("/")[1] === anchor.pathname.split("/")[1])
            }
        });
    }

    onMount(() => {
        document.addEventListener("astro:page-load", updateActiveStatus)

        return () => {
            document.removeEventListener("astro:page-load", updateActiveStatus);
        }
    })
</script>
<!-- svelte-ignore css_unused_selector -->
<style>
    a.active .navBarChild {
        background-color: #fff;
        animation: textColourChange 2s infinite;
    }
    .navBar {
        background: #000000bb;
        border-bottom: 2px solid;
        display: grid;
        grid-template-columns: auto auto auto auto auto auto;
        animation: colourChange 2s infinite;
    }

    .navBarChild {
        padding: 10px;
        color: #ff00ff;
        animation: colourChange 2s infinite;
        border-left: 1px solid;
        border-right: 1px solid;
        font-size: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: color 0.2s, background-color 0.2s;
    }

    .navBarChild:hover {
        background-color: #ffffff;
        color: #00ffff;
        transition: color 0.2s, background-color 0.2s;
    }
</style>

<nav class="navBar">
    <a bind:this={anchorElements[0]} href="{import.meta.env.BASE_URL}/"><div class="navBarChild"><span class="material-symbols-rounded">home</span></div></a>
    <a bind:this={anchorElements[1]} href="{import.meta.env.BASE_URL}/me"><div class="navBarChild"><span class="material-symbols-rounded">person</span></div></a>
    <a bind:this={anchorElements[2]} href="{import.meta.env.BASE_URL}/personal"><div class="navBarChild"><span class="material-symbols-rounded">code_xml</span></div></a>
    <a bind:this={anchorElements[3]} href="{import.meta.env.BASE_URL}/past"><div class="navBarChild"><span class="material-symbols-rounded">work_history</span></div></a>
    <a bind:this={anchorElements[4]} href="{import.meta.env.BASE_URL}/cat"><div class="navBarChild"><span class="material-symbols-rounded">pets</span></div></a>
    <a bind:this={anchorElements[5]} href="{import.meta.env.BASE_URL}/contact"><div class="navBarChild"><span class="material-symbols-rounded">person_add</span></div></a>
</nav>
