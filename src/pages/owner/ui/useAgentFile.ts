import { useRegistrationFile, type AgentSummary } from '../../../shared/lib/explorer';

/** Registration file behind an agent; undefined while it is being fetched. */
export function useAgentFile(agent: AgentSummary) {
  return useRegistrationFile(agent.agentURI, agent.file);
}
