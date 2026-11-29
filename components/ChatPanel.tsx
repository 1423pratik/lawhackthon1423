"use client";

import { TEMPLATE_CATALOG } from "@lib/legal-templates";
import type { AnswerOption, ChatMessage, ContractType } from "@lib/types";
import { useEffect, useRef, useState, type RefObject } from "react";

type ChatPanelProps = {
  contractType: ContractType;
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: (text?: string) => void;
  isLoading: boolean;
  inputRef?: RefObject<HTMLTextAreaElement>;
  options: AnswerOption[];
  why?: string;
  pickingTemplate: boolean;
  onPickTemplate: (type: ContractType) => void;
  locked?: boolean;
  onPasteBrief?: (text: string) => void;
};

export default function ChatPanel({
  messages,
  input,
  onInputChange,
  onSend,
  isLoading,
  inputRef,
  options,
  why,
  pickingTemplate,
  onPickTemplate,
  locked,
  onPasteBrief,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [briefOpen, setBriefOpen] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!pickingTemplate) setBriefOpen(false);
  }, [pickingTemplate]);

  const lastAssistant = [...messages].reverse().find((item) => item.role === "assistant");

  return (
    <section className="pane pane-agent" aria-labelledby="agentLabel">
      <header className="pane-head">
        <span className="agent-avatar" aria-hidden="true">
          CC
        </span>
        <div>
          <h3 id="agentLabel">Drafting agent</h3>
          <p>{locked ? "Version locked" : "Asks before it assumes"}</p>
        </div>
      </header>

      <div className="chat" aria-live="polite">
        {pickingTemplate ? (
          <div className="msg msg-agent">
            <span className="msg-q">Agent asks</span>
            Which approved template should I draft from? I only fill vetted Indian forms — I will not write a contract from scratch.
          </div>
        ) : null}

        {messages.map((message, index) => {
          const isLastAsk = message.role === "assistant" && message === lastAssistant && Boolean(why);
          return (
            <div key={`${message.role}-${index}`} className={`msg ${message.role === "user" ? "msg-user" : "msg-agent"}`}>
              {message.role === "assistant" ? <span className="msg-q">Agent asks</span> : null}
              {message.content}
              {isLastAsk ? <span className="why">{why}</span> : null}
            </div>
          );
        })}

        {isLoading ? (
          <div className="msg msg-agent typing" aria-label="Drafting">
            <i />
            <i />
            <i />
          </div>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <div className="chat-actions">
        {locked ? (
          <p className="req-empty" style={{ margin: 0 }}>
            This version is approved and locked. Create a revision from the review pane to edit.
          </p>
        ) : null}
        {!locked && pickingTemplate ? (
          <>
            {TEMPLATE_CATALOG.map((tmpl) => (
              <button key={tmpl.id} type="button" className="answer" onClick={() => onPickTemplate(tmpl.type)}>
                <span>{tmpl.title}</span>
                <small>{tmpl.version}</small>
              </button>
            ))}
            {onPasteBrief ? (
              briefOpen ? (
                <form
                  className="composer composer-brief"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const value = input.trim();
                    if (!value) return;
                    onPasteBrief(value);
                  }}
                >
                  <textarea
                    ref={inputRef}
                    value={input}
                    rows={3}
                    onChange={(event) => onInputChange(event.target.value)}
                    placeholder="Paste term sheet or email"
                  />
                  <div className="composer-row">
                    <button type="button" className="text-btn" onClick={() => setBriefOpen(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
                      Extract
                    </button>
                  </div>
                </form>
              ) : (
                <button type="button" className="text-btn brief-toggle" onClick={() => setBriefOpen(true)}>
                  Or paste a term sheet or email
                </button>
              )
            ) : null}
          </>
        ) : null}

        {!locked && !pickingTemplate && !isLoading
          ? options.map((option, index) => (
              <button
                key={`${option.label}-${index}`}
                type="button"
                className={`answer ${index === 0 ? "answer-primary" : ""}`}
                onClick={() => onSend(option.value)}
              >
                {option.label}
                {option.sub ? <small>{option.sub}</small> : null}
              </button>
            ))
          : null}

        {!locked && !pickingTemplate ? (
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              onSend();
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              rows={2}
              onChange={(event) => onInputChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  onSend();
                }
              }}
              placeholder="Type an answer, or pick a chip above"
            />
            <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
              Send
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
