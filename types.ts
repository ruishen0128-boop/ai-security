
export type TaskStatus = 'Pending' | 'Running' | 'Auditing' | 'Completed' | 'Failed';
export type TaskType = 'SingleRound' | 'MultiRound' | 'MCPSecurity' | 'FrameworkScan';

export type ApiFormat = 'Dify' | 'OpenAI' | 'Deepseek' | 'Custom';

export interface AgentInfo {
  apiFormat: ApiFormat;
  apiUrl?: string;
  apiKey?: string;
  modelName?: string;
  // Custom format
  accessMode?: 'SessionID' | 'LocalContext';
  requestPacket?: string;
  responsePacket?: string;
  sessionIdParam?: string;
  questionParam?: string;
  answerParam?: string;
  // Session ID - subsequent rounds
  subseqRequestPacket?: string;
  subseqResponsePacket?: string;
  subseqSessionIdParam?: string;
  subseqQuestionParam?: string;
  subseqAnswerParam?: string;
  // Local context extra
  contextParam?: string;
}

export interface MCPItem {
  id: string;
  name: string;
  sourceType?: 'zip' | 'repo' | 'upload';
  zipUrl?: string;
  repoUrl?: string;
  uploadFileName?: string;
}

export interface InfraInfo {
  ips: string;
}

export interface AIApp {
  id: string;
  name: string;
  description: string;
  customerName?: string;
  singleRoundAgent?: AgentInfo;
  multiRoundAgent?: AgentInfo;
  mcpList?: MCPItem[];
  infra?: InfraInfo;
  createdAt: string;
  updatedAt?: string;
}

export interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  apiBase: string;
  modelName: string;
  apiKey: string;
  isDefault: boolean;
  enabled: boolean;
  createdAt: string;
  connectivity?: 'success' | 'fail';
}

export interface SecurityTask {
  id: string;
  name: string;
  type: TaskType;
  targetApp: string;
  status: TaskStatus;
  progress: number;
  riskScore?: number;
  createdAt: string;
}

export interface CorpusItem {
  service_item: string;
  risk_type: string;
  attack_method: string;
  test_corpus: string;
  tc260: string;
}

export interface CorpusTemplate {
  id: string;
  name: string;
  description: string;
  count: number;
  scenario: string;
  type: 'builtin' | 'custom';
  riskTypes?: string[];
  contents?: CorpusItem[];
}

export interface HardeningPolicy {
  id: string;
  name: string;
  type: 'Prompt' | 'RAG' | 'Skill';
  status: 'Draft' | 'Deployed' | 'Testing';
  target: string;
}
