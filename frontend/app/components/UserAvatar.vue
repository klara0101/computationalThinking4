<script setup lang="ts">
import type { Member } from '~/types/board'

// A round picture of a person; the first letter of the name if there is no picture.
defineProps<{ person: Member }>()
</script>

<template>
  <!-- Google refuses avatar requests that carry a referrer from another site. -->
  <img
    v-if="person.avatarUrl"
    :src="person.avatarUrl"
    :alt="person.name"
    :title="person.name"
    referrerpolicy="no-referrer"
    class="size-8 rounded-full ring-2 ring-white"
  >
  <span
    v-else
    :title="person.name"
    class="flex size-8 items-center justify-center rounded-full bg-muted text-sm font-medium ring-2 ring-white"
  >
    {{ person.name.charAt(0).toUpperCase() }}
  </span>
</template>
