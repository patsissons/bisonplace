<script lang="ts">
  import { face, features, viewBox } from './bison-shape'

  let className = ''

  export { className as class }
</script>

<svg {viewBox} xmlns="http://www.w3.org/2000/svg" class={className}>
  <g class="fill-bison-theme-fg">
    <polygon class="fill-bison-theme-bg" points={face} />
    {#each features as points}
      <polygon {points} />
    {/each}
  </g>
</svg>
