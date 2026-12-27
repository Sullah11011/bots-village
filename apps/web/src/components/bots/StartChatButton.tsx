"use client";

import { MessageSquare } from "lucide-react";
import { useFormStatus } from "react-dom";

export default function StartChatButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending}
      className="focus-ring inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet to-azure px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
      <MessageSquare className="h-4 w-4" aria-hidden />
      {pending ? "Starting…" : "Start chat"}
    </button>
  );
}
