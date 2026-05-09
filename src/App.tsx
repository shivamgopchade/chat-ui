import { useState, type ChangeEvent, useRef, useEffect } from 'react'
import './App.css'
import UploadRoundedIcon from '@mui/icons-material/UploadRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import { Button, FormControl, IconButton, InputAdornment, OutlinedInput } from '@mui/material';
import { sendMessage, get_user_chats, get_user_chat } from './api/client'
import Skeleton from '@mui/material/Skeleton';

export type Message = {
  id: string
  role: 'user' | 'assistant'
  text: string
  loading?: boolean
}

export interface ChatThread {
  conversation_id?: string
  title: string
}

type ChatHistory = {
  conversation: Message[]
  conversation_id?: string
}

export function App() {
  const [chats, setChats] = useState<ChatThread[]>([])
  const [conversations, setConversations] = useState<Message[]>([])
  const [activeChatId, setActiveChatId] = useState<string | undefined>(undefined)
  const [draft, setDraft] = useState('')
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const titleRef = useRef<string>("")

  useEffect(() => {
    loadChats()
  }, [])

  // useEffect(() => {
  //   loadChat()
  // }, [activeChatId])

  const loadChats = () => {
    get_user_chats().then((response) => setChats((prev) => response)).catch((err) => console.log(err));
  }

  const loadChat = (conversation_id: string | undefined) => {
    if (conversation_id) {
      get_user_chat(conversation_id).then((response) => setConversations(() => response)).catch((err) => console.log(err))
      setActiveChatId(() => conversation_id)
    }
  }

  const handleNewChat = () => {
    const newChat: ChatThread = {
      conversation_id: undefined,
      title: 'New chat',
    }

    titleRef.current = "New Chat"

    setChats((previous) => [newChat, ...previous])
    setActiveChatId(() => undefined)
    setDraft('')
    setAttachedFile(null)
  }

  const handleSend = () => {
    const content = draft.trim()
    if (!content && !attachedFile) return

    setConversations((previous) =>
      [...previous,
      { id: `user-${Date.now()}`, role: 'user', text: content || (attachedFile ? `Attached: ${attachedFile.name}` : '') },
      { id: `assistant-${Date.now()}`, role: 'assistant', loading: true, text: "" }]
    )
    setDraft((prev) => "")
    setAttachedFile(() => null)
    setLoading(true)

    if (attachedFile || content) {
      sendMessage({ message: content, file: attachedFile, conversation_id: activeChatId }).then((chat_response) => {
        setConversations((previous) =>
          [...previous.slice(0, previous.length - 1), chat_response.message]
        )
        //new chat. setting cov id and title
        if (!activeChatId) {
          titleRef.current = chat_response.title
          setChats((previous) => {
            previous[0].conversation_id = chat_response.conversation_id.toString()
            previous[0].title = chat_response.title

            return previous
          })
          setActiveChatId((prev) => chat_response.conversation_id)
        }
      }).finally(() => {
        setLoading(false)
      })
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null
    setAttachedFile(file)
  }

  return (
    <div className="app-shell">
      <section className="chat-app">
        <aside className="sidebar">
          <div className="sidebar-header">
            <div>
              <p className="eyebrow">Chats</p>
              <h1>Conversations</h1>
            </div>
            <Button className="new-chat" variant="text" size="medium" onClick={handleNewChat}>
              New chat
            </Button>
          </div>

          <div className="chat-list">
            {chats.map((chat) => (
              <button
                key={chat.conversation_id}
                className={`chat-item ${chat.conversation_id === activeChatId ? 'active' : ''}`}
                onClick={() => loadChat(chat.conversation_id)}
                type="button"
              >
                <div>
                  <p className="chat-title">{chat.title}</p>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main className="chat-panel">
          <div className="chat-header">
            <div>
              <p className="chat-current-title">{titleRef.current}</p>
            </div>
          </div>

          <section className="message-list">
            {conversations.length === 0 ? (
              <div className="empty-state">
                <strong>Start the conversation</strong>
                <p>Your message will appear here once you send it.</p>
              </div>
            ) : (
              conversations.map((message) => (
                <article
                  key={message.id}
                  className={`message-bubble ${message.role === 'assistant' ? 'assistant' : 'user'} ${message.loading ? 'loading' : ''}`}
                >
                  {message.loading ? <Skeleton animation="wave" sx={{ height: "100%", width: "100%" }} /> : message.text}
                </article>
              ))
            )}
          </section>

          <footer className="chat-input">
            {attachedFile && (
              <div className="attachment-preview">
                <span><AttachFileRoundedIcon /> {attachedFile.name}</span>
                <button type="button" onClick={() => setAttachedFile(null)}>✕</button>
              </div>
            )}
            <div className="input-row">
              <div className="input-wrapper">
                <FormControl variant="outlined" fullWidth sx={{ borderColor: "white", border: 1, borderRadius: 2 }} focused={false}>
                  <OutlinedInput
                    placeholder='Say Hello!'
                    id="outlined-adornment-password"
                    type={'text'}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        handleSend()
                      }
                    }}
                    fullWidth
                    sx={{ input: { color: '#ffffff' } }}
                    endAdornment={
                      <InputAdornment position="end" classes=".MuiInputAdornment-sizeSmall" sx={{ gap: 1 }}>
                        <IconButton
                          onClick={() => fileInputRef.current?.click()}
                          edge="end"
                        >
                          <UploadRoundedIcon htmlColor='white' />
                        </IconButton>
                        <IconButton
                          onClick={handleSend}
                          edge="end"
                          disabled={loading}
                        >
                          <SendRoundedIcon htmlColor='white' />
                        </IconButton>
                      </InputAdornment>
                    }
                  />
                </FormControl>
                <input
                  ref={fileInputRef}
                  hidden
                  type="file"
                  onChange={handleFileChange}
                  accept='.pdf,.txt,'
                />
              </div>
            </div>
          </footer>
        </main>
      </section>
    </div>
  )
}

export default App
