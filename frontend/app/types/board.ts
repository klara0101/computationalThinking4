// A board holds objects; every object belongs to exactly one board.
export interface Board {
  id: string
  name: string
  createdAt: string
}

// What the overview shows of each member of a board.
export interface Member {
  name: string
  avatarUrl?: string
}

// In the overview, every board comes with its members.
export interface BoardWithMembers extends Board {
  members: Member[]
}
