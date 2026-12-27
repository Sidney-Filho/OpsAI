import os
from langchain_core.tools import StructuredTool
from app.agents.chat_agent import ChatAgent
from app.agents.sql_agent import SQLAgent

DEFAULT_MODEL = "openai/gpt-oss-120b"

class AIOrchestrator:
    def __init__(self):
        db_uri = os.getenv("SUPABASE_DB_URI")
        model = os.getenv("GROQ_MODEL", DEFAULT_MODEL)
        
        # 1. Create the SQL executor
        self.sql_executor = SQLAgent(db_uri, model)

        # 2. Define the database tool.
        # The 'description' is what tells the ChatAgent WHEN to use this tool.
        # StructuredTool reads the signature SQLAgent.run(question: str) and
        # builds a schema with one argument named "question". With a plain
        # Tool the argument was called "__arg1", a generic name the ChatAgent
        # code never read (see chat_agent.py).
        sql_tool = StructuredTool.from_function(
            name="query_database",
            func=self.sql_executor.run,
            description=(
                "Use this to answer any question that needs real data about operations, "
                "costs, statuses, assets, vendors, processes or business units. "
                "Input 'question': a clear, self-contained question in natural language."
            )
        )
        
        # 3. Create the ChatAgent with the list of tools
        self.chat_agent = ChatAgent(tools=[sql_tool], model=model)

    def handle_message(self, message: str) -> str:
        """
        The ChatAgent receives the message, decides whether it needs the
        tool, calls the SQLAgent if so, and writes the final answer.
        """
        return self.chat_agent.ask(message)