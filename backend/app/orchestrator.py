import os
from langchain_core.tools import StructuredTool
from app.agents.chat_agent import ChatAgent
from app.agents.sql_agent import SQLAgent

class AIOrchestrator:
    def __init__(self):
        db_uri = os.getenv("SUPABASE_DB_URI")
        
        # 1. Instancia o executor de SQL
        self.sql_executor = SQLAgent(db_uri)
        
        # 2. Define a ferramenta de banco de dados
        # A 'description' é o que diz ao ChatAgent QUANDO usar essa ferramenta
        # StructuredTool lê a assinatura de SQLAgent.run(question: str) e cria
        # um schema com um argumento chamado "question". Com o Tool simples, o
        # argumento se chamava "__arg1", um nome genérico que o código do
        # ChatAgent não lia (veja chat_agent.py).
        sql_tool = StructuredTool.from_function(
            name="query_database",
            func=self.sql_executor.run,
            description=(
                "Use this to answer any question that needs real data about operations, "
                "costs, statuses, assets, vendors, processes or business units. "
                "Input 'question': a clear, self-contained question in natural language."
            )
        )
        
        # 3. Inicializa o ChatAgent passando a lista de ferramentas
        self.chat_agent = ChatAgent(tools=[sql_tool])

    def handle_message(self, message: str) -> str:
        """
        O fluxo agora é automático:
        O ChatAgent recebe a mensagem -> Decide se precisa da Tool -> 
        Chama o SQLAgent -> Formata a resposta final.
        """
        return self.chat_agent.ask(message)