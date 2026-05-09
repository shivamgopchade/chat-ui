import { FILE_PROCESS_API, SEND_MESSAGE_API, ALL_CHATS_API, CHAT_API } from "./api.tsx"
import type { Message, ChatThread } from "../App.tsx"

interface sendMessageProps {
    message: string
    file: File | null
    conversation_id?: string
}

interface sendMessageResponse {
    message: Message
    conversation_id: string
    title: string
}

interface chatPayload {
    role: "user" | "assistant"
    content: string
    conversation_id: string
}

interface chatResponse {
    role: "user" | "assistant"
    content: string
    conversation_id: string
    title: string
}

interface chat {
    content: string
    conversation_id: string
    role: string
}
interface getChatResponse {
    conversation_id: string
    chats: chat[]
}


const baseurl = import.meta.env.VITE_SERVICE_BASE_URL
const token = import.meta.env.VITE_USER_TOKEN

export async function sendMessage({ message, file, conversation_id }: sendMessageProps): Promise<sendMessageResponse> {
    if (file) {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch(baseurl + FILE_PROCESS_API + conversation_id, {
            method: "POST",
            headers: { "Authorization": token },
            body: formData
        })
        const response_json = await response.json()
        if (!response.ok) {
            const message = response_json.detail ? response_json.detail : `failed processing file ${file.name}`
            throw new Error(message)
        }

        return {
            message: {
                id: `assistant-${Date.now()}`,
                role: response_json.role,
                text: response_json.content,
                loading: false
            },
            conversation_id: response_json.conversation_id,
            title: response_json.title
        }
    }
    else {
        const payload = {
            role: "user",
            content: message,
            conversation_id: conversation_id || null
        }

        const response = await fetch(baseurl + SEND_MESSAGE_API, {
            method: "POST",
            headers: { "Authorization": token, "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })

        const response_json: chatResponse = await response.json()

        if (!response.ok) {
            throw new Error("failed getting agent response")
        }

        return {
            message: {
                id: `assistant-${Date.now()}`,
                role: response_json.role,
                text: response_json.content,
                loading: false
            },
            conversation_id: response_json.conversation_id,
            title: response_json.title
        }
    }
}

export async function get_user_chats(): Promise<ChatThread[]> {
    const response = await fetch(baseurl + ALL_CHATS_API, {
        method: "GET",
        headers: { "Authorization": token },
    })
    const response_json = await response.json()

    if (!response.ok) {
        throw new Error("failed getting user chats")
    }

    return response_json;
}


export async function get_user_chat(conversation_id: string): Promise<Message[]> {
    const response = await fetch(baseurl + CHAT_API + conversation_id, {
        method: "GET",
        headers: { "Authorization": token },
    })
    const response_json: getChatResponse = await response.json()

    if (!response.ok) {
        throw new Error("failed getting user chats")
    }

    return response_json.chats.map((chat) => {
        return {
            id: `${chat.role}-${Date.now()}`,
            role: chat.role,
            text: chat.content,
            loading: false
        }
    });
}