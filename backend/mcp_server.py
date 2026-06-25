import os
import json

from dotenv import load_dotenv
from fastmcp import FastMCP
from google.cloud import bigquery

load_dotenv()

# MCP Server
mcp = FastMCP("BigQuery Engine")

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")

client = bigquery.Client(
    project=PROJECT_ID
)


@mcp.tool()
def get_schema(table_name: str = None) -> str:
    """
    Returns schema information for a specific table, or schemas for ALL tables if no table_name is provided.
    """
    if table_name:
        query = f"""
        SELECT
            column_name,
            data_type
        FROM
            `agentic_demo.INFORMATION_SCHEMA.COLUMNS`
        WHERE
            table_name = '{table_name}'
        """
        try:
            rows = client.query(query).result()
            schema_info = [
                f"{row.column_name} ({row.data_type})"
                for row in rows
            ]
            if not schema_info:
                return f"Table '{table_name}' not found or has no columns."
            return f"""
            Dataset: agentic_demo
            Table: {table_name}
            Fully Qualified Table Name: agentic_demo.{table_name}
            Columns:
            {chr(10).join(schema_info)}
            """
        except Exception as e:
            return f"Error fetching schema for {table_name}: {str(e)}"
    else:
        # Fetch columns for all tables
        query = """
        SELECT
            table_name,
            column_name,
            data_type
        FROM
            `agentic_demo.INFORMATION_SCHEMA.COLUMNS`
        ORDER BY
            table_name, column_name
        """
        try:
            rows = client.query(query).result()
            tables = {}
            for row in rows:
                if row.table_name not in tables:
                    tables[row.table_name] = []
                tables[row.table_name].append(f"{row.column_name} ({row.data_type})")
            
            if not tables:
                return "No tables found in the dataset agentic_demo."
                
            schema_text = ["Available Tables and Columns in 'agentic_demo':"]
            for t_name, cols in tables.items():
                schema_text.append(f"\nTable: agentic_demo.{t_name}")
                schema_text.append("Columns:")
                for col in cols:
                    schema_text.append(f"  - {col}")
            return "\n".join(schema_text)
        except Exception as e:
            return f"Error fetching all schemas: {str(e)}"


@mcp.tool()
def execute_sql(query: str) -> str:
    """
    Executes SELECT queries against BigQuery.
    """

    if not query.strip().upper().startswith("SELECT"):
        return "Error: Only SELECT queries are allowed."

    try:
        rows = client.query(query).result()

        data = [
            dict(row.items())
            for row in rows
        ]

        return json.dumps(data, default=str)

    except Exception as e:
        return f"SQL Execution Error: {str(e)}"


if __name__ == "__main__":

    mcp.run(
        transport="http",
        host="0.0.0.0",
        port=9000
    )