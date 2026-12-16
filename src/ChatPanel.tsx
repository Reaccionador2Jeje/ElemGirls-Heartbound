import { useEffect, useState, type FormEvent } from "react";
import type { Character } from "./types";
import { createCharacterReply, type ChatMessage } from "./chat-engine";

type Props = { character: Character };
function readHistory(id: string): ChatMessage[] {
  try { const value = JSON.parse(localStorage.getItem(`heartbound:chat:${id}`) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}

export default function ChatPanel({ character }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => readHistory(character.id));
  const [draft, setDraft] = useState("");
  useEffect(() => { setMessages(readHistory(character.id)); setDraft(""); }, [character.id]);
  useEffect(() => { localStorage.setItem(`heartbound:chat:${character.id}`, JSON.stringify(messages.slice(-100))); }, [character.id, messages]);

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", text, createdAt: Date.now() };
    const next = [...messages, userMessage];
    const response: ChatMessage = { id: crypto.randomUUID(), role: "character", text: createCharacterReply(character, text, next), createdAt: Date.now() + 1 };
    setMessages([...next, response]); setDraft("");
  }
  function clearChat() { setMessages([]); localStorage.removeItem(`heartbound:chat:${character.id}`); }

  return (
    <section className="chat-panel">
      <div className="chat-heading"><div><span className="eyebrow">CONVERSACIÓN · MOTOR LOCAL</span><h2>Habla con {character.name}</h2></div><button className="chat-clear" onClick={clearChat} disabled={!messages.length}>Borrar historial</button></div>
      <p className="chat-notice">Respuestas narrativas basadas en la personalidad del personaje. El historial se guarda únicamente en este dispositivo.</p>
      <div className="chat-transcript" aria-live="polite">
        {messages.length === 0 ? <div className="chat-empty"><span>{character.emoji}</span><strong>¡Hola! Soy {character.name}.</strong><p>¿Qué te gustaría conversar hoy?</p></div> : messages.map((message) => (
          <div className={message.role === "user" ? "chat-message user-message" : "chat-message character-message"} key={message.id}>
            {message.role === "character" && <span className="chat-avatar">{character.emoji}</span>}<p>{message.text}</p>
          </div>
        ))}
      </div>
      <form className="chat-compose" onSubmit={send}>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={500} placeholder={`Escribe algo para ${character.name}…`} aria-label="Mensaje" />
        <button type="submit" disabled={!draft.trim()}>Enviar ↗</button>
      </form>
      <div className="chat-footnote">Conversación ficticia · Sin conexión a servicios externos · Máximo 500 caracteres por mensaje</div>
    </section>
  );
}
