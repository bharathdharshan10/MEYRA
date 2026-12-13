
def get_agent_response(agent, message: str, conversation_id: str):

    config = {
        "configurable": {
            "thread_id": conversation_id
        }
    }

    response = agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": message
                }
            ]
        },
        config=config
    )

    answer = response["messages"][-1].content

    return answer
