from google.adk.tools.mcp_tool.mcp_toolset import MCPToolset
from google.adk.tools.mcp_tool.mcp_session_manager import StreamableHTTPConnectionParams

MCP_URL = "http://localhost:9000/mcp"

toolset = MCPToolset(
    connection_params=StreamableHTTPConnectionParams(
        url=MCP_URL
    )
)