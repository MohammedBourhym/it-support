import { Message } from "./message.model"


export interface Conversation {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  messages: Message[]
  active: boolean
}

