<script setup lang="ts">
import type { User } from '~/types/user'
import { LogOut as LogOutIcon } from '@lucide/vue'

// Shows who is logged in, with a logout button.
defineProps<{ user: User }>()
const { logout } = useAuth()
</script>

<template>
  <div class="flex items-center gap-3">
    <UserAvatar :person="user" />
    <span class="text-sm font-medium">{{ user.name }}</span>
    <Button variant="ghost" size="icon-sm" aria-label="Logout" @click="logout">
      <LogOutIcon />
    </Button>
  </div>
</template>
