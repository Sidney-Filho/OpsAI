import os
import re
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage, ToolMessage

class ChatAgent:
    def __init__(self, tools):
        self.llm = ChatGroq(
            model="openai/gpt-oss-120b",
            temperature=0.1, # low temperature keeps answers factual
            api_key=os.getenv("GROQ_API_KEY")
        )
        self.tools_map = {tool.name: tool for tool in tools}
        self.llm_with_tools = self.llm.bind_tools(tools)
        
        self.system_prompt = """You are a business intelligence assistant for operational KPIs.
Your only source of data is the 'query_database' tool.

RULES:
1. Always answer in the same language as the user's question.
2. If the user asks about KPIs or any data, you MUST use the 'query_database' tool. Never invent numbers.
3. If the tool returns an error, say briefly that you could not access the data, in the user's language.
4. Only answer questions about operations, costs, assets, vendors, processes and business units; politely decline anything else.
5. Use Markdown tables when showing several values."""

    @staticmethod
    def _extract_question(args: dict, fallback: str) -> str:
        """Get the question the LLM sent to the tool.

        Looks for the schema's name ("question") first, then for common names
        models sometimes use. If none is there, takes the first non-empty
        string value, and only as a last resort the user's original message.
        """
        for key in ("question", "__arg1", "input", "query"):
            value = args.get(key)
            if isinstance(value, str) and value.strip():
                return value.strip()
        for value in args.values():
            if isinstance(value, str) and value.strip():
                return value.strip()
        return fallback

    def ask(self, message: str) -> str:
        messages = [
            SystemMessage(content=self.system_prompt),
            HumanMessage(content=message)
        ]
        
        # 1. First call
        response = self.llm_with_tools.invoke(messages)
        
        # 2. If the model asks for a tool
        if response.tool_calls:
            messages.append(response)
            
            for tool_call in response.tool_calls:
                tool_name = tool_call["name"].lower()
                tool_to_call = self.tools_map.get(tool_name)
                
                if tool_to_call:
                    # The LLM decides what text goes to the tool (often a
                    # rewritten, self-contained version of the user's question).
                    # It arrives in tool_call["args"] under the schema's name.
                    query_for_sql = self._extract_question(tool_call["args"], message)

                    # Call the SQLAgent with the question the LLM chose
                    result = tool_to_call.invoke({"question": query_for_sql})
                else:
                    result = f"Unknown tool: {tool_call['name']}"

                # Every tool_call needs a matching ToolMessage, otherwise
                # the second LLM call is rejected.
                messages.append(ToolMessage(
                    content=str(result),
                    tool_call_id=tool_call["id"]
                ))
            
            # 3. Final, human-friendly answer
            response = self.llm_with_tools.invoke(messages)
        
        # Strip <think> tags
        clean_content = re.sub(r'<think>.*?</think>', '', response.content, flags=re.DOTALL).strip()
        return clean_content