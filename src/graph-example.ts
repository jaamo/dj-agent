import { StateGraph, END, START } from '@langchain/langgraph';
import { BaseMessage, HumanMessage } from '@langchain/core/messages';

// Define the state interface
interface GraphState {
  messages: BaseMessage[];
}

/**
 * Simple node that processes a message
 */
async function processNode(state: GraphState): Promise<GraphState> {
  const lastMessage = state.messages[state.messages.length - 1];
  const content = lastMessage.content as string;
  
  // Simple processing: echo back with a prefix
  const processedContent = `Processed: ${content.toUpperCase()}`;
  
  return {
    messages: [
      ...state.messages,
      new HumanMessage(processedContent),
    ],
  };
}

/**
 * Creates and returns a simple LangGraph workflow
 */
export function createGraph() {
  const workflow = new StateGraph<GraphState>({
    channels: {
      messages: {
        reducer: (x: BaseMessage[], y: BaseMessage[]) => x.concat(y),
        default: () => [],
      },
    },
  });

  // Add nodes
  workflow.addNode('process', processNode);

  // Set entry point
  workflow.addEdge(START, 'process');
  workflow.addEdge('process', END);

  // Compile the graph
  return workflow.compile();
}

/**
 * Example function that runs a simple graph
 */
export async function graphExample(input: string): Promise<string> {
  const graph = createGraph();
  
  const initialState: GraphState = {
    messages: [new HumanMessage(input)],
  };

  const result = await graph.invoke(initialState);
  
  const lastMessage = result.messages[result.messages.length - 1];
  return lastMessage.content as string;
}
