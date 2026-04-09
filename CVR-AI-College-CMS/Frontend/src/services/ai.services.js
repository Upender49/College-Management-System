import { api_college } from "./api";

const CHATBOT_URL = "http://127.0.0.1:5000/ai/chat/";

export const sendChatbotMessage = async (message, studentId, collegeId, history, onChunk) => {
  try {
    const res = await fetch(`${CHATBOT_URL}${collegeId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        student_id: studentId,
        history,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Server error: ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop(); // keep incomplete line

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const parsed = JSON.parse(line.slice(6));
          if (parsed.type === "chunk" && parsed.text) {
             onChunk(parsed.text);
          }
        } catch (_) {}
      }
    }
  } catch (error) {
    throw error;
  }
};
