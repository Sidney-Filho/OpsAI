from langchain_groq import ChatGroq
from langchain_community.utilities import SQLDatabase
from langchain_community.agent_toolkits import create_sql_agent
from langchain_community.agent_toolkits.sql.toolkit import SQLDatabaseToolkit
import os

class SQLAgent:
    def __init__(self, db_uri: str):
        # Temperature 0 is key for accurate SQL
        self.llm = ChatGroq(
            model="openai/gpt-oss-120b",
            temperature=0,
            api_key=os.getenv("GROQ_API_KEY")
        )

        self.db = SQLDatabase.from_uri(db_uri)
        self.toolkit = SQLDatabaseToolkit(db=self.db, llm=self.llm)

        # Agent specialized in querying the database
        self.agent = create_sql_agent(
            llm=self.llm,
            toolkit=self.toolkit,
            agent_type="openai-tools",
            verbose=False,
            max_iterations=5, # a bit higher to allow complex queries
            max_execution_time=20,
            # "force" is the only method the "openai-tools" agent supports.
            # "generate" only exists on the legacy text-based (ReAct) agent;
            # here it raised ValueError exactly when the limit was reached.
            early_stopping_method="force",
        )

    def run(self, question: str) -> str:
        """
        Core of the query_database tool: takes a question, writes the SQL,
        runs it and returns the result.
        """
        try:
            response = self.agent.invoke({"input": question})
            output = response.get("output", str(response))
            # With "force", when max_iterations/max_execution_time is hit
            # LangChain returns a fixed sentence ("Agent stopped due to ...").
            # Replace it with a clear message for the ChatAgent to relay.
            if output.startswith("Agent stopped"):
                return (
                    "Error querying the database: the query was too complex and hit "
                    "the step or time limit before reaching an answer."
                )
            return output
        except Exception as e:
            return f"Error querying the database: {str(e)}"