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

<nav class="navBar">
    <a bind:this={anchorElements[0]} href="/"><div class="navBarChild"><span class="material-symbols-rounded">home</span></div></a>
    <a bind:this={anchorElements[1]} href="/me"><div class="navBarChild"><span class="material-symbols-rounded">person</span></div></a>
    <a bind:this={anchorElements[2]} href="/personal"><div class="navBarChild"><span class="material-symbols-rounded">code_xml</span></div></a>
    <a bind:this={anchorElements[3]} href="/past"><div class="navBarChild"><span class="material-symbols-rounded">work_history</span></div></a>
    <a bind:this={anchorElements[4]} href="/cat"><div class="navBarChild"><span class="material-symbols-rounded">pets</span></div></a>
    <a bind:this={anchorElements[5]} href="/contact"><div class="navBarChild"><span class="material-symbols-rounded">person_add</span></div></a>
</nav>