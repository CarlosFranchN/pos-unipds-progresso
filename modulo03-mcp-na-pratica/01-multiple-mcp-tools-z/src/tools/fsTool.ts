// https://github.com/mongodb-js/mongodb-mcp-server
export const getFSTool = () => {
    return {
        "filesystem": {
            transport: 'stdio' as const,
            "command": "npx",
            "args": ["-y", "@modelcontextprotocol/server-filesystem", `${process.cwd()}`],
        }
    }
}