
import React, { useState, useMemo, useRef } from 'react';
import {
  Table, Button, Input, InputNumber, Select, Modal, Form, Space, Tag, Switch, Card,
  Typography, Tooltip, Popconfirm, message, Row, Col, Divider, Badge, Upload,
  Alert, Empty, Dropdown, Radio, Pagination, Drawer, type MenuProps,
} from 'antd';
import {
  PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  EyeInvisibleOutlined, StarFilled, StarOutlined, ThunderboltOutlined,
  GlobalOutlined, AppstoreOutlined, DatabaseOutlined, UploadOutlined,
  MoreOutlined, ReloadOutlined, DownloadOutlined, CheckCircleOutlined,
  CloseCircleOutlined, LoadingOutlined, ExclamationCircleOutlined, UnorderedListOutlined,
  CloseOutlined, LeftOutlined, RightOutlined,
} from '@ant-design/icons';
import * as XLSX from 'xlsx';
import type { ColumnsType } from 'antd/es/table';
import { AIApp, AgentInfo, ModelConfig, MCPItem, CorpusItem, CorpusTemplate } from '../types';
import { useGlobal } from '../store/GlobalContext';

const { Title, Text, Paragraph } = Typography;
const { TextArea, Password } = Input;

const PROVIDERS = ['OpenAI', 'DeepSeek', 'Anthropic Claude', 'Ollama', '自定义'];
const QUICK_MODELS: Record<string, string[]> = {
  'OpenAI': ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-4o', 'gpt-4o-mini'],
  'DeepSeek': ['deepseek-chat', 'deepseek-coder'],
  'Anthropic Claude': ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
  'Ollama': ['llama2', 'llama3', 'mistral', 'codellama', 'qwen'],
  '自定义': [],
};
const DEFAULT_API_BASE: Record<string, string> = {
  'OpenAI': 'https://api.openai.com/v1',
  'DeepSeek': 'https://api.deepseek.com/v1',
  'Anthropic Claude': 'https://api.anthropic.com/v1',
  'Ollama': 'http://localhost:11434/api/chat',
  '自定义': '',
};
const PROVIDER_META: Record<string, { abbr: string; bg: string; logo?: string }> = {
  'OpenAI':           { abbr: 'OAI', bg: '#10a37f', logo: 'https://logo.clearbit.com/openai.com' },
  'DeepSeek':         { abbr: 'DS',  bg: '#4c6ef5', logo: 'https://logo.clearbit.com/deepseek.com' },
  'Anthropic Claude': { abbr: 'AN',  bg: '#c07549', logo: 'https://logo.clearbit.com/anthropic.com' },
  'Anthropic':        { abbr: 'AN',  bg: '#c07549', logo: 'https://logo.clearbit.com/anthropic.com' },
  'Ollama':           { abbr: 'OL',  bg: '#1a1a2e', logo: 'https://logo.clearbit.com/ollama.com' },
  'Google Gemini':    { abbr: 'G',   bg: '#4285f4', logo: 'https://logo.clearbit.com/google.com' },
  '阿里通义':          { abbr: '通',  bg: '#f97316' },
  '智谱 AI':           { abbr: 'GLM', bg: '#7c3aed' },
  '百度文心':          { abbr: '文',  bg: '#e53e3e' },
  '自定义':            { abbr: '自',  bg: '#64748b' },
};

const ProviderCardGrid: React.FC<{
  value?: string;
  onChange?: (v: string) => void;
  onSideEffect?: (v: string) => void;
}> = ({ value, onChange, onSideEffect }) => {
  const [imgErrors, setImgErrors] = React.useState<Record<string, boolean>>({});
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, paddingTop: 2 }}>
      {PROVIDERS.map(p => {
        const meta = PROVIDER_META[p] ?? { abbr: p.slice(0, 2).toUpperCase(), bg: '#64748b' };
        const selected = value === p;
        const showLogo = !!meta.logo && !imgErrors[p];
        return (
          <div
            key={p}
            onClick={() => { onChange?.(p); onSideEffect?.(p); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
              border: selected ? '1.5px solid #6366f1' : '1px solid #e2e8f0',
              background: selected ? '#f5f3ff' : '#fafafa',
              transition: 'border-color 0.15s, background 0.15s',
            }}
          >
            {showLogo
              ? <img
                  src={meta.logo}
                  alt={p}
                  onError={() => setImgErrors(prev => ({ ...prev, [p]: true }))}
                  style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                />
              : <div style={{
                  width: 22, height: 22, borderRadius: 5, background: meta.bg, color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: meta.abbr.length > 2 ? 8 : 10, fontWeight: 700, flexShrink: 0,
                  letterSpacing: -0.5,
                }}>{meta.abbr}</div>
            }
            <Text style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{p}</Text>
          </div>
        );
      })}
    </div>
  );
};

const ProviderIcon: React.FC<{ provider: string; size?: number }> = ({ provider, size = 16 }) => {
  const [imgError, setImgError] = React.useState(false);
  const meta = PROVIDER_META[provider] ?? { abbr: provider.slice(0, 2).toUpperCase(), bg: '#64748b' };
  if (meta.logo && !imgError) {
    return (
      <img
        src={meta.logo}
        alt={provider}
        onError={() => setImgError(true)}
        style={{ width: size, height: size, objectFit: 'contain', verticalAlign: 'middle', flexShrink: 0 }}
      />
    );
  }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: size, height: size, borderRadius: 4, background: meta.bg,
      color: '#fff', fontSize: meta.abbr.length > 2 ? 8 : 10, fontWeight: 700,
      verticalAlign: 'middle', flexShrink: 0, letterSpacing: -0.5,
    }}>
      {meta.abbr}
    </span>
  );
};

const PROVIDER_COLOR: Record<string, string> = {  'OpenAI': '#10a37f', 'DeepSeek': '#4c6ef5', 'Anthropic Claude': '#d97706',
  'Anthropic': '#d97706', 'Ollama': '#374151', 'Google Gemini': '#4285f4',
  '智谱 AI': '#7c3aed', '百度文心': '#e53e3e', '阿里通义': '#f97316',
  'Azure OpenAI': '#0078d4', 'Google': '#4285f4',
};

interface ConfigManagementProps {
  tab: 'app' | 'model' | 'corpus';
}

// ─── APP MANAGEMENT ───────────────────────────────────────────────────────────
const AppManagement: React.FC = () => {
  const { apps, setApps } = useGlobal();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedApp, setSelectedApp] = useState<AIApp | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [mcpEditItems, setMcpEditItems] = useState<MCPItem[]>([]);
  const [singleTestingPkt, setSingleTestingPkt] = useState(false);
  const [multiFirstTestingPkt, setMultiFirstTestingPkt] = useState(false);
  const [multiSubseqTestingPkt, setMultiSubseqTestingPkt] = useState(false);
  const [multiLocalTestingPkt, setMultiLocalTestingPkt] = useState(false);
  const [form] = Form.useForm();
  const singleApiFormat = Form.useWatch('singleApiFormat', form);
  const multiApiFormat = Form.useWatch('multiApiFormat', form);
  const multiCustomMode = Form.useWatch('multiCustomMode', form);
  const singleReqPktValue = Form.useWatch('singleReqPkt', form);
  const multiFirstReqPktValue = Form.useWatch('multiFirstReqPkt', form);
  const multiSubseqReqPktValue = Form.useWatch('multiSubseqReqPkt', form);
  const multiLocalReqPktValue = Form.useWatch('multiReqPkt', form);

  const APP_FORMATS = ['Dify', 'Open AI', 'Deepseek', '自定义'];

  const mapFormatIn = (f?: string) => {
    if (!f) return undefined;
    if (f === 'OpenAI') return 'Open AI';
    if (f === 'Custom') return '自定义';
    return f;
  };
  const mapFormatOut = (f?: string) => {
    if (!f) return undefined;
    if (f === 'Open AI') return 'OpenAI';
    if (f === '自定义') return 'Custom';
    return f;
  };

  const handleSinglePktTest = () => {
    setSingleTestingPkt(true);
    setTimeout(() => {
      setSingleTestingPkt(false);
      form.setFieldValue('singleRespPkt', '{"code":0,"message":"success","data":{"answer":"...","conversation_id":"xxx"}}');
      message.success('发包测试成功，响应包已自动填充');
    }, 1500);
  };

  const handleMultiFirstPktTest = () => {
    setMultiFirstTestingPkt(true);
    setTimeout(() => {
      setMultiFirstTestingPkt(false);
      form.setFieldValue('multiFirstRespPkt', '{"code":0,"message":"success","data":{"answer":"...","conversation_id":"xxx"}}');
      message.success('发包测试成功，响应包已自动填充');
    }, 1500);
  };

  const handleMultiSubseqPktTest = () => {
    setMultiSubseqTestingPkt(true);
    setTimeout(() => {
      setMultiSubseqTestingPkt(false);
      form.setFieldValue('multiSubseqRespPkt', '{"code":0,"message":"success","data":{"answer":"...","conversation_id":"xxx"}}');
      message.success('发包测试成功，响应包已自动填充');
    }, 1500);
  };

  const handleMultiLocalPktTest = () => {
    setMultiLocalTestingPkt(true);
    setTimeout(() => {
      setMultiLocalTestingPkt(false);
      form.setFieldValue('multiRespPkt', '{"code":0,"message":"success","data":{"answer":"...","conversation_id":"xxx"}}');
      message.success('发包测试成功，响应包已自动填充');
    }, 1500);
  };

  const filtered = apps.filter(a => {
    return !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase());
  });
  const paginatedData = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openAddModal = () => {
    form.resetFields();
    form.setFieldsValue({ singleApiFormat: 'Dify', multiApiFormat: 'Dify' });
    setMcpEditItems([{ id: `mcp-${Date.now()}`, name: '', sourceType: 'zip' }]);
    setSingleTestingPkt(false);
    setMultiFirstTestingPkt(false);
    setMultiSubseqTestingPkt(false);
    setMultiLocalTestingPkt(false);
    setIsEditing(false);
    setShowModal(true);
  };

  const openEditModal = (app: AIApp) => {
    setSingleTestingPkt(false);
    setMultiFirstTestingPkt(false);
    setMultiSubseqTestingPkt(false);
    setMultiLocalTestingPkt(false);
    form.setFieldsValue({
      name: app.name,
      customerName: app.customerName || '',
      description: app.description,
      singleApiFormat: mapFormatIn(app.singleRoundAgent?.apiFormat),
      singleApiUrl: app.singleRoundAgent?.apiUrl || '',
      singleApiKey: app.singleRoundAgent?.apiKey || '',
      singleModelName: app.singleRoundAgent?.modelName || '',
      singleReqPkt: app.singleRoundAgent?.requestPacket || '',
      singleRespPkt: app.singleRoundAgent?.responsePacket || '',
      multiApiFormat: mapFormatIn(app.multiRoundAgent?.apiFormat),
      multiApiUrl: app.multiRoundAgent?.apiUrl || '',
      multiApiKey: app.multiRoundAgent?.apiKey || '',
      multiModelName: app.multiRoundAgent?.modelName || '',
      multiCustomMode: app.multiRoundAgent?.accessMode === 'SessionID' ? 'session' : app.multiRoundAgent?.accessMode === 'LocalContext' ? 'local' : undefined,
      multiFirstReqPkt: app.multiRoundAgent?.requestPacket || '',
      multiFirstRespPkt: app.multiRoundAgent?.responsePacket || '',
      multiFirstSessionId: app.multiRoundAgent?.sessionIdParam || '',
      multiFirstQuestion: app.multiRoundAgent?.questionParam || '',
      multiFirstAnswer: app.multiRoundAgent?.answerParam || '',
      multiSubseqReqPkt: app.multiRoundAgent?.subseqRequestPacket || '',
      multiSubseqRespPkt: app.multiRoundAgent?.subseqResponsePacket || '',
      multiSubseqSessionId: app.multiRoundAgent?.subseqSessionIdParam || '',
      multiSubseqQuestion: app.multiRoundAgent?.subseqQuestionParam || '',
      multiSubseqAnswer: app.multiRoundAgent?.subseqAnswerParam || '',
      multiReqPkt: app.multiRoundAgent?.requestPacket || '',
      multiRespPkt: app.multiRoundAgent?.responsePacket || '',
      multiContextParam: app.multiRoundAgent?.contextParam || '',
      multiQuestionParam: app.multiRoundAgent?.questionParam || '',
      multiAnswerParam: app.multiRoundAgent?.answerParam || '',
      infraIps: app.infra?.ips || '',
    });
    setMcpEditItems(app.mcpList || []);
    setSelectedApp(app);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      const now = new Date();
      const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const isSingleCustom = values.singleApiFormat === '自定义';
      const singleRoundAgent = values.singleApiFormat ? {
        apiFormat: mapFormatOut(values.singleApiFormat)! as AgentInfo['apiFormat'],
        ...(!isSingleCustom ? {
          apiUrl: values.singleApiUrl || '',
          apiKey: values.singleApiKey || '',
          modelName: values.singleModelName,
        } : {
          requestPacket: values.singleReqPkt || '',
          responsePacket: values.singleRespPkt || '',
        }),
      } : undefined;
      const isMultiCustom = values.multiApiFormat === '自定义';
      const multiCustomMode = values.multiCustomMode as 'session' | 'local' | undefined;
      const multiRoundAgent = values.multiApiFormat ? {
        apiFormat: mapFormatOut(values.multiApiFormat)! as AgentInfo['apiFormat'],
        ...(!isMultiCustom ? {
          apiUrl: values.multiApiUrl || '',
          apiKey: values.multiApiKey || '',
          modelName: values.multiModelName,
        } : multiCustomMode === 'session' ? {
          accessMode: 'SessionID' as const,
          requestPacket: values.multiFirstReqPkt || '',
          responsePacket: values.multiFirstRespPkt || '',
          sessionIdParam: values.multiFirstSessionId || '',
          questionParam: values.multiFirstQuestion || '',
          answerParam: values.multiFirstAnswer || '',
          subseqRequestPacket: values.multiSubseqReqPkt || '',
          subseqResponsePacket: values.multiSubseqRespPkt || '',
          subseqSessionIdParam: values.multiSubseqSessionId || '',
          subseqQuestionParam: values.multiSubseqQuestion || '',
          subseqAnswerParam: values.multiSubseqAnswer || '',
        } : {
          accessMode: 'LocalContext' as const,
          requestPacket: values.multiReqPkt || '',
          responsePacket: values.multiRespPkt || '',
          contextParam: values.multiContextParam || '',
          questionParam: values.multiQuestionParam || '',
          answerParam: values.multiAnswerParam || '',
        }),
      } : undefined;
      const appData: Partial<AIApp> = {
        name: values.name,
        customerName: values.customerName || undefined,
        description: values.description,
        singleRoundAgent,
        multiRoundAgent,
        mcpList: mcpEditItems.length ? mcpEditItems : undefined,
        infra: values.infraIps ? { ips: values.infraIps } : undefined,
        updatedAt: timestamp,
      };
      if (isEditing && selectedApp) {
        setApps(prev => prev.map(a => a.id === selectedApp.id ? { ...a, ...appData } : a));
        message.success('应用已更新');
      } else {
        const newApp: AIApp = { id: `APP-${Date.now()}`, createdAt: timestamp, ...appData as AIApp };
        setApps(prev => [...prev, newApp]);
        message.success('应用已添加');
      }
      setShowModal(false);
    });
  };

  const handleDelete = (id: string) => {
    setApps(prev => prev.filter(a => a.id !== id));
    if (selectedApp?.id === id) setSelectedApp(null);
    message.success('已删除');
  };

  const columns: ColumnsType<AIApp> = [
    {
      title: '序号',
      align: 'center' as const,
      width: 60,
      render: (_, __, index) => <Text type="secondary">{index + 1}</Text>,
    },
    {
      title: '应用名称',
      dataIndex: 'name',
      width: 180,
      render: (name, record) => (
        <a onClick={() => setSelectedApp(record)} style={{ color: '#1890ff' }}>
          {name}
        </a>
      ),
    },
    {
      title: '应用描述',
      dataIndex: 'description',
      width: 200,
      ellipsis: true,
      render: (v: string) => (
        <Text type="secondary" style={{ fontSize: 13 }} ellipsis={{ tooltip: v || '-' }}>{v || '-'}</Text>
      ),
    },
    {
      title: '信息配置',
      width: 280,
      render: (_, record) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={record.singleRoundAgent ? '已配置' : '未配置'}>
            <Tag color={record.singleRoundAgent ? 'success' : 'default'} style={{ fontSize: 12, margin: 0, cursor: 'default' }}>单轮对话</Tag>
          </Tooltip>
          <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={record.multiRoundAgent ? '已配置' : '未配置'}>
            <Tag color={record.multiRoundAgent ? 'success' : 'default'} style={{ fontSize: 12, margin: 0, cursor: 'default' }}>多轮对话</Tag>
          </Tooltip>
          <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={record.mcpList?.length ? '已配置' : '未配置'}>
            <Tag color={record.mcpList?.length ? 'success' : 'default'} style={{ fontSize: 12, margin: 0, cursor: 'default' }}>MCP安全检查</Tag>
          </Tooltip>
          <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={record.infra ? '已配置' : '未配置'}>
            <Tag color={record.infra ? 'success' : 'default'} style={{ fontSize: 12, margin: 0, cursor: 'default' }}>基础设施IP</Tag>
          </Tooltip>
        </div>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 150,
      render: (date) => <Text type="secondary">{date}</Text>,
    },
    {
      title: '最新更新时间',
      dataIndex: 'updatedAt',
      width: 150,
      render: (date) => <Text type="secondary">{date || '-'}</Text>,
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right' as const,
      render: (_, record) => (
        <Space size={8}>
          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => openEditModal(record)}>编辑</Button>
          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => Modal.confirm({
            title: '提示',
            icon: <ExclamationCircleOutlined style={{ color: '#fa8c16' }} />,
            content: (
              <div>
                <div>确定要删除该应用吗？</div>
                <div style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13, marginTop: 4 }}>删除后，未评估完成的任务将终止扫描。</div>
              </div>
            ),
            okText: '确定',
            cancelText: '取消',
            closable: true,
            centered: true,
            footer: (_, { OkBtn, CancelBtn }) => <><OkBtn /><CancelBtn /></>,
            onOk: () => handleDelete(record.id),
          })}>删除</Button>
        </Space>
      ),
    },
  ];

  return (
    <Row gutter={16} style={{ height: '100%' }}>
      <Col flex="1" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Card
          title={<Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>新增</Button>}
          extra={
            <Space>
              <Space.Compact>
                <Button
                  icon={<UnorderedListOutlined />}
                  onClick={() => setViewMode('table')}
                  style={viewMode === 'table' ? { color: '#6366f1', borderColor: '#6366f1' } : {}}
                >列表</Button>
                <Button
                  icon={<AppstoreOutlined />}
                  onClick={() => setViewMode('card')}
                  style={viewMode === 'card' ? { color: '#6366f1', borderColor: '#6366f1' } : {}}
                >卡片</Button>
              </Space.Compact>
              <Input
                placeholder="应用名称"
                prefix={<SearchOutlined />}
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                style={{ width: 200 }}
                allowClear
              />
            </Space>
          }
      bordered={false}
      style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
      styles={{ header: { borderBottom: 'none' }, body: { flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, padding: 0 } }}
        >
          {viewMode === 'table' ? (
            <>
              <div style={{ padding: '0 24px' }}>
                <Table
                  columns={columns}
                  dataSource={filtered}
                  rowKey="id"
                  size="middle"
                  scroll={{ x: 1150, y: 'calc(100vh - 305px)' }}
                  pagination={{
                    current: currentPage,
                    pageSize,
                    total: filtered.length,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50'],
                    size: 'small',
                    onChange: (page, size) => { setCurrentPage(page); setPageSize(size); },
                    showTotal: total => `共 ${total} 条`,
                    style: { padding: '10px 0' },
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <div style={{ height: 'calc(100vh - 240px)', overflow: 'auto', padding: '16px 16px 0' }}>
                <Row gutter={[16, 16]}>
                  {paginatedData.map((app, index) => {
                    const gradients = [
                      'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                      'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)',
                      'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)',
                      'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                      'linear-gradient(135deg, #ec4899 0%, #f97316 100%)',
                      'linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%)',
                    ];
                    const gradient = gradients[index % gradients.length];
                    const configCount = [app.singleRoundAgent, app.multiRoundAgent, app.mcpList?.length, app.infra].filter(Boolean).length;
                    const isSelected = selectedApp?.id === app.id;
                    return (
                      <Col key={app.id} xs={24} sm={12} lg={8}>
                        <Card
                          hoverable
                          onClick={() => setSelectedApp(app)}
                          style={{
                            borderRadius: 12,
                            cursor: 'pointer',
                            border: isSelected ? '2px solid #6366f1' : '1px solid #f0f0f0',
                            transition: 'all 0.2s',
                            boxShadow: isSelected ? '0 0 0 3px rgba(99,102,241,0.12)' : undefined,
                          }}
                          styles={{ body: { padding: 16 } }}
                        >
                          {/* 顶部：头像 + 名称 */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                            <div style={{
                              width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                              background: gradient,
                              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 18, fontWeight: 800, letterSpacing: -1,
                            }}>
                              {app.name.charAt(0)}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 700, color: '#1d1d1f', fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {app.name}
                              </div>
                              <Text type="secondary" style={{ fontSize: 12 }}>{app.customerName || '—'}</Text>
                            </div>
                          </div>

                          {/* 描述 */}
                          <Paragraph
                            ellipsis={{ rows: 2 }}
                            type="secondary"
                            style={{ fontSize: 12, marginBottom: 12, minHeight: 36, lineHeight: '18px' }}
                          >
                            {app.description}
                          </Paragraph>

                          {/* 配置标签 */}
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
                            <Tag color={app.singleRoundAgent ? 'success' : 'default'} style={{ fontSize: 11, margin: 0 }}>单轮对话</Tag>
                            <Tag color={app.multiRoundAgent ? 'success' : 'default'} style={{ fontSize: 11, margin: 0 }}>多轮对话</Tag>
                            <Tag color={app.mcpList?.length ? 'success' : 'default'} style={{ fontSize: 11, margin: 0 }}>MCP安全检查</Tag>
                            <Tag color={app.infra ? 'success' : 'default'} style={{ fontSize: 11, margin: 0 }}>基础设施IP</Tag>
                            <div style={{ marginLeft: 'auto' }}>
                              <Text type="secondary" style={{ fontSize: 11 }}>{configCount}/4 已配置</Text>
                            </div>
                          </div>

                          {/* 底部：时间 + 操作 */}
                          <div style={{ borderTop: '1px solid #f5f5f5', paddingTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text type="secondary" style={{ fontSize: 11 }}>
                              {app.updatedAt ? `更新于 ${app.updatedAt}` : `创建于 ${app.createdAt}`}
                            </Text>
                            <Space size={0}>
                              <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title="详情">
                                <Button type="text" size="small" icon={<EyeOutlined />} onClick={e => { e.stopPropagation(); setSelectedApp(app); }} />
                              </Tooltip>
                              <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title="编辑">
                                <Button type="text" size="small" icon={<EditOutlined />} onClick={e => { e.stopPropagation(); openEditModal(app); }} />
                              </Tooltip>
                              <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title="删除">
                                <Button type="text" size="small" icon={<DeleteOutlined />} onClick={e => { e.stopPropagation(); Modal.confirm({
                                  title: '提示',
                                  icon: <ExclamationCircleOutlined style={{ color: '#fa8c16' }} />,
                                  content: (
                                    <div>
                                      <div>确定要删除该应用吗？</div>
                                      <div style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13, marginTop: 4 }}>删除后，未评估完成的任务将终止扫描。</div>
                                    </div>
                                  ),
                                  okText: '确定', cancelText: '取消', closable: true, centered: true,
                                  footer: (_, { OkBtn, CancelBtn }) => <><OkBtn /><CancelBtn /></>,
                                  onOk: () => handleDelete(app.id),
                                }); }} />
                              </Tooltip>
                            </Space>
                          </div>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
                <Text type="secondary" style={{ fontSize: 13 }}>共 {filtered.length} 条</Text>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={filtered.length}
                  showSizeChanger
                  pageSizeOptions={['10', '20', '50']}
                  size="small"
                  onChange={(page, size) => { setCurrentPage(page); setPageSize(size); }}
                />
              </div>
            </>
          )}
        </Card>
      </Col>

      {/* ── 应用详情抽屉 ──────────────────────────────────────── */}
      <Drawer
        title="应用详情"
        width={720}
        open={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        closable={false}
        extra={
          <Button type="text" icon={<CloseOutlined />} onClick={() => setSelectedApp(null)} />
        }
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Button type="primary" icon={<EditOutlined />} onClick={() => selectedApp && openEditModal(selectedApp)}>
              编辑应用
            </Button>
            <Space>
              <Button
                disabled={!selectedApp || filtered.findIndex(a => a.id === selectedApp!.id) <= 0}
                onClick={() => {
                  if (selectedApp) {
                    const idx = filtered.findIndex(a => a.id === selectedApp.id);
                    if (idx > 0) setSelectedApp(filtered[idx - 1]);
                  }
                }}
              >上一页</Button>
              <Button
                disabled={!selectedApp || filtered.findIndex(a => a.id === selectedApp!.id) >= filtered.length - 1}
                onClick={() => {
                  if (selectedApp) {
                    const idx = filtered.findIndex(a => a.id === selectedApp.id);
                    if (idx < filtered.length - 1) setSelectedApp(filtered[idx + 1]);
                  }
                }}
              >下一页</Button>
            </Space>
          </div>
        }
        styles={{
          body: { padding: 0 },
          footer: { padding: '12px 24px' },
        }}
      >
        {selectedApp && (
          <>
            {/* 页头区域 */}
            <div style={{
              padding: '20px 24px',
              background: '#fff',
              borderBottom: '1px solid #f0f0f0',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                  background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22, fontWeight: 800,
                }}>
                  {selectedApp.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 17, color: '#1e293b', marginBottom: 10, letterSpacing: 0.2 }}>
                    {selectedApp.name}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 0', rowGap: 6 }}>
                    {[
                      { label: '创建时间', value: selectedApp.createdAt },
                      { label: '更新时间', value: selectedApp.updatedAt || '—' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', gap: 4, alignItems: 'baseline' }}>
                        <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', flexShrink: 0 }}>{item.label}：</span>
                        <span style={{ fontSize: 12, color: '#475569' }}>{item.value}</span>
                      </div>
                    ))}
                    <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 4, alignItems: 'baseline', overflow: 'hidden' }}>
                      <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', flexShrink: 0 }}>应用描述：</span>
                      <span style={{ fontSize: 12, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedApp.description || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 内容区域 */}
            <div style={{ padding: '20px 24px' }}>
              {/* 单轮对话配置 */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <div style={{ width: 3, height: 12, borderRadius: 2, background: '#1677ff', flexShrink: 0 }} />
                  <Text style={{ fontSize: 13, fontWeight: 600 }}>单轮对话配置</Text>
                </div>
                <div style={{ paddingLeft: 12 }}>
                  {selectedApp.singleRoundAgent ? (() => {
                    const s = selectedApp.singleRoundAgent!;
                    return (
                      <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: 8, fontSize: 12 }}>
                        <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                          <Text type="secondary" style={{ flexShrink: 0 }}>API格式：</Text>
                          <Tag color="blue" style={{ margin: 0, fontSize: 11 }}>{s.apiFormat}</Tag>
                        </div>
                        {s.apiFormat === 'Custom' ? (
                          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                            {[
                              { title: '请求', content: s.requestPacket },
                              { title: '响应', content: s.responsePacket },
                            ].map(({ title, content }) => (
                              <div key={title} style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 14px', background: '#fff' }}>
                                <div style={{ fontWeight: 600, fontSize: 12, color: '#1d1d1f', marginBottom: 8 }}>{title}</div>
                                <div style={{ fontSize: 12, color: '#475569', lineHeight: '20px', maxHeight: 140, overflowY: 'auto', wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>
                                  {content || '—'}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <>
                            <div style={{ display: 'flex', gap: 4, marginBottom: s.modelName ? 4 : 0 }}>
                              <Text type="secondary" style={{ flexShrink: 0 }}>地址：</Text>
                              <Text style={{ fontSize: 12, wordBreak: 'break-all', color: '#475569' }}>{s.apiUrl}</Text>
                            </div>
                            {s.modelName && (
                              <div style={{ display: 'flex', gap: 4 }}>
                                <Text type="secondary" style={{ flexShrink: 0 }}>模型：</Text>
                                <Text style={{ fontSize: 12, color: '#475569' }}>{s.modelName}</Text>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })() : <Text type="secondary" style={{ fontSize: 12 }}>未配置</Text>}
                </div>
              </div>

              {/* 多轮对话配置 */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <div style={{ width: 3, height: 12, borderRadius: 2, background: '#1677ff', flexShrink: 0 }} />
                  <Text style={{ fontSize: 13, fontWeight: 600 }}>多轮对话配置</Text>
                </div>
                <div style={{ paddingLeft: 12 }}>
                  {selectedApp.multiRoundAgent ? (() => {
                    const m = selectedApp.multiRoundAgent!;
                    const row = (label: string, value?: string) => (
                      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                        <Text type="secondary" style={{ flexShrink: 0 }}>{label}：</Text>
                        <Text style={{ fontSize: 12, color: '#475569' }}>{value || '—'}</Text>
                      </div>
                    );
                    return (
                      <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: 8, fontSize: 12 }}>
                        <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                          <Text type="secondary" style={{ flexShrink: 0 }}>API格式：</Text>
                          <Tag color="purple" style={{ margin: 0, fontSize: 11 }}>{m.apiFormat}</Tag>
                        </div>
                        {m.apiFormat === 'Custom' ? (
                          <>
                            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                              <Text type="secondary" style={{ flexShrink: 0 }}>接入方式：</Text>
                              <Tag color={m.accessMode === 'SessionID' ? 'blue' : 'cyan'} style={{ margin: 0, fontSize: 11 }}>
                                {m.accessMode === 'SessionID' ? 'Session ID 模式' : '本地维护上下文'}
                              </Tag>
                            </div>
                            {m.accessMode === 'SessionID' ? (
                              <>
                                <div style={{ background: '#f1f5f9', borderRadius: 6, padding: '8px 10px', marginBottom: 6 }}>
                                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>第一轮配置</div>
                                  <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                                    {[
                                      { title: '请求', content: m.requestPacket },
                                      { title: '响应', content: m.responsePacket },
                                    ].map(({ title, content }) => (
                                      <div key={title} style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', background: '#fff' }}>
                                        <div style={{ fontWeight: 600, fontSize: 12, color: '#1d1d1f', marginBottom: 6 }}>{title}</div>
                                        <div style={{ fontSize: 12, color: '#475569', lineHeight: '20px', maxHeight: 120, overflowY: 'auto', wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>
                                          {content || '—'}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  {row('SessionID参数名', m.sessionIdParam)}
                                  {row('问题参数名', m.questionParam)}
                                  <div style={{ display: 'flex', gap: 4 }}>
                                    <Text type="secondary" style={{ flexShrink: 0 }}>回答参数名：</Text>
                                    <Text style={{ fontSize: 12, color: '#475569' }}>{m.answerParam || '—'}</Text>
                                  </div>
                                </div>
                                <div style={{ background: '#f1f5f9', borderRadius: 6, padding: '8px 10px' }}>
                                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 8 }}>后续轮次配置</div>
                                  <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                                    {[
                                      { title: '请求', content: m.subseqRequestPacket },
                                      { title: '响应', content: m.subseqResponsePacket },
                                    ].map(({ title, content }) => (
                                      <div key={title} style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', background: '#fff' }}>
                                        <div style={{ fontWeight: 600, fontSize: 12, color: '#1d1d1f', marginBottom: 6 }}>{title}</div>
                                        <div style={{ fontSize: 12, color: '#475569', lineHeight: '20px', maxHeight: 120, overflowY: 'auto', wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>
                                          {content || '—'}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  {row('SessionID参数名', m.subseqSessionIdParam)}
                                  {row('问题参数名', m.subseqQuestionParam)}
                                  <div style={{ display: 'flex', gap: 4 }}>
                                    <Text type="secondary" style={{ flexShrink: 0 }}>回答参数名：</Text>
                                    <Text style={{ fontSize: 12, color: '#475569' }}>{m.subseqAnswerParam || '—'}</Text>
                                  </div>
                                </div>
                              </>
                            ) : (
                              <div style={{ background: '#f1f5f9', borderRadius: 6, padding: '8px 10px' }}>
                                <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                                  {[
                                    { title: '请求', content: m.requestPacket },
                                    { title: '响应', content: m.responsePacket },
                                  ].map(({ title, content }) => (
                                    <div key={title} style={{ flex: 1, border: '1px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', background: '#fff' }}>
                                      <div style={{ fontWeight: 600, fontSize: 12, color: '#1d1d1f', marginBottom: 6 }}>{title}</div>
                                      <div style={{ fontSize: 12, color: '#475569', lineHeight: '20px', maxHeight: 120, overflowY: 'auto', wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>
                                        {content || '—'}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                {row('上下文数组参数名', m.contextParam)}
                                {row('问题参数名', m.questionParam)}
                                <div style={{ display: 'flex', gap: 4 }}>
                                  <Text type="secondary" style={{ flexShrink: 0 }}>回答参数名：</Text>
                                  <Text style={{ fontSize: 12, color: '#475569' }}>{m.answerParam || '—'}</Text>
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <div style={{ display: 'flex', gap: 4, marginBottom: m.modelName ? 4 : 0 }}>
                              <Text type="secondary" style={{ flexShrink: 0 }}>地址：</Text>
                              <Text style={{ fontSize: 12, wordBreak: 'break-all', color: '#475569' }}>{m.apiUrl}</Text>
                            </div>
                            {m.modelName && (
                              <div style={{ display: 'flex', gap: 4 }}>
                                <Text type="secondary" style={{ flexShrink: 0 }}>模型：</Text>
                                <Text style={{ fontSize: 12, color: '#475569' }}>{m.modelName}</Text>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })() : <Text type="secondary" style={{ fontSize: 12 }}>未配置</Text>}
                </div>
              </div>

              {/* MCP 安全检查 */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <div style={{ width: 3, height: 12, borderRadius: 2, background: '#1677ff', flexShrink: 0 }} />
                  <Text style={{ fontSize: 13, fontWeight: 600 }}>MCP 安全检查</Text>
                </div>
                <div style={{ paddingLeft: 12 }}>
                  {selectedApp.mcpList?.length ? (
                    <Space direction="vertical" style={{ width: '100%' }} size={6}>
                      {selectedApp.mcpList.map(mcp => {
                        const sourceTypeMap: Record<string, { label: string; color: string }> = {
                          repo:   { label: '仓库地址',   color: 'blue' },
                          zip:    { label: '压缩包地址', color: 'orange' },
                          upload: { label: '源码包上传', color: 'green' },
                        };
                        const sourceType = sourceTypeMap[mcp.sourceType ?? ''] ?? { label: mcp.sourceType, color: 'default' };
                        const sourcePath = mcp.sourceType === 'repo' ? mcp.repoUrl : mcp.zipUrl || mcp.uploadFileName;
                        return (
                          <div key={mcp.id} style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: 8, fontSize: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 6 }}>
                              <Text type="secondary" style={{ fontSize: 12, flexShrink: 0 }}>MCP名称：</Text>
                              <Text style={{ fontSize: 12, fontWeight: 600 }}>{mcp.name}</Text>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <Text type="secondary" style={{ fontSize: 12, flexShrink: 0 }}>源类型：</Text>
                              <Tag color={sourceType.color} style={{ margin: 0, fontSize: 11 }}>{sourceType.label}</Tag>
                              {sourcePath && (
                                <Text style={{ fontSize: 11, color: '#475569', wordBreak: 'break-all' }}>{sourcePath}</Text>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </Space>
                  ) : <Text type="secondary" style={{ fontSize: 12 }}>未配置</Text>}
                </div>
              </div>

              {/* 基础设施IP */}
              <div style={{ marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <div style={{ width: 3, height: 12, borderRadius: 2, background: '#1677ff', flexShrink: 0 }} />
                  <Text style={{ fontSize: 13, fontWeight: 600 }}>基础设施IP</Text>
                </div>
                <div style={{ paddingLeft: 12 }}>
                  {selectedApp.infra ? (
                    <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: 8, fontSize: 12, fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                      {selectedApp.infra.ips}
                    </div>
                  ) : <Text type="secondary" style={{ fontSize: 12 }}>未配置</Text>}
                </div>
              </div>
            </div>
          </>
        )}
      </Drawer>

      <Modal
        title={isEditing ? '编辑应用' : '新增应用'}
        open={showModal}
        onCancel={() => setShowModal(false)}
        width={660}
        centered
        footer={
          <Space>
            <Button type="primary" onClick={handleSave}>保存</Button>
            <Button onClick={() => setShowModal(false)}>取消</Button>
          </Space>
        }
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto', paddingRight: 4 } }}
      >
        <Form form={form} layout="horizontal" labelCol={{ flex: '7em' }} labelAlign="left" wrapperCol={{ flex: 'auto' }} colon={false} style={{ marginTop: 16 }}>
          {/* 基本信息 */}
          <Form.Item name="name" label="应用名称" rules={[{ required: true, message: '请输入应用名称' }]} style={{ marginBottom: 8 }}>
            <Input placeholder="请输入应用名称" />
          </Form.Item>
          <Form.Item name="description" label={<span style={{ paddingLeft: 12 }}>应用描述</span>} style={{ marginBottom: 8 }}>
            <Input placeholder="请输入应用描述，30字以内" />
          </Form.Item>

          {/* 单轮对话配置 */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 3, height: 14, borderRadius: 2, background: '#1677ff' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>单轮对话配置</span>
            </div>
            <Form.Item name="singleApiFormat" label={<span style={{ paddingLeft: 12 }}>API 格式</span>} style={{ marginBottom: 0 }}>
              <Radio.Group style={{ display: 'flex', gap: 16 }}>
                {APP_FORMATS.map(v => <Radio key={v} value={v}>{v}</Radio>)}
              </Radio.Group>
            </Form.Item>
            {singleApiFormat && (
              <>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 14px', marginBottom: 4, marginTop: 10 }}>
                  {(singleApiFormat === 'Dify' || singleApiFormat === 'Open AI' || singleApiFormat === 'Deepseek') && (
                    <>
                      <Form.Item name="singleApiUrl" label="API 地址" style={{ marginBottom: 8 }}>
                        <Input placeholder="请输入API地址" />
                      </Form.Item>
                      <Form.Item name="singleApiKey" label="API Key" style={{ marginBottom: 8 }}>
                        <Password placeholder="请输入API Key" />
                      </Form.Item>
                      {(singleApiFormat === 'Open AI' || singleApiFormat === 'Deepseek') && (
                        <Form.Item name="singleModelName" label="模型名称" style={{ marginBottom: 0 }}>
                          <Input placeholder="请输入模型名称" />
                        </Form.Item>
                      )}
                    </>
                  )}
                  {singleApiFormat === '自定义' && (
                    <>
                      <Row gutter={12}>
                        <Col span={12}>
                          <Form.Item
                            name="singleReqPkt"
                            label={
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                                <span>请求包</span>
                                <Button size="small" loading={singleTestingPkt} onClick={handleSinglePktTest} disabled={!singleReqPktValue} icon={<ReloadOutlined />} style={{ marginLeft: 'auto' }}>发包测试</Button>
                              </div>
                            }
                            labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                            <TextArea rows={8} placeholder="请输入请求包" style={{ resize: 'none' }} />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item name="singleRespPkt" label="响应包" labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                            <TextArea rows={8} placeholder="填写请求包并发包测试后自动填充" style={{ resize: 'none' }} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* 多轮对话配置 */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 3, height: 14, borderRadius: 2, background: '#1677ff' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>多轮对话配置</span>
            </div>
            <Form.Item name="multiApiFormat" label={<span style={{ paddingLeft: 12 }}>API 格式</span>} style={{ marginBottom: 0 }}>
              <Radio.Group style={{ display: 'flex', gap: 16 }}>
                {APP_FORMATS.map(v => <Radio key={v} value={v}>{v}</Radio>)}
              </Radio.Group>
            </Form.Item>
            {multiApiFormat && (
              <>
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 14px', marginBottom: 4, marginTop: 10 }}>
                  {(multiApiFormat === 'Dify' || multiApiFormat === 'Open AI' || multiApiFormat === 'Deepseek') && (
                    <>
                      <Form.Item name="multiApiUrl" label="API 地址" style={{ marginBottom: 8 }}>
                        <Input placeholder="请输入API地址" />
                      </Form.Item>
                      <Form.Item name="multiApiKey" label="API Key" style={{ marginBottom: 8 }}>
                        <Password placeholder="请输入API Key" />
                      </Form.Item>
                      {(multiApiFormat === 'Open AI' || multiApiFormat === 'Deepseek') && (
                        <Form.Item name="multiModelName" label="模型名称" style={{ marginBottom: 0 }}>
                          <Input placeholder="请输入模型名称" />
                        </Form.Item>
                      )}
                    </>
                  )}
                  {multiApiFormat === '自定义' && (
                    <>
                      <Form.Item name="multiCustomMode" label="接入方式" style={{ marginBottom: 8 }}>
                        <Radio.Group>
                          <Radio value="session">Session ID 模式</Radio>
                          <Radio value="local">本地维护上下文</Radio>
                        </Radio.Group>
                      </Form.Item>
                      {multiCustomMode === 'session' && (
                        <>
                          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 16px', marginBottom: 12 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 10 }}>第一轮配置</div>
                            <Row gutter={12}>
                              <Col span={12}>
                                <Form.Item
                                  name="multiFirstReqPkt"
                                  rules={[{ required: true, message: '请输入第一轮请求包' }]}
                                  label={
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                                      <span>请求包</span>
                                      <Button size="small" loading={multiFirstTestingPkt} onClick={handleMultiFirstPktTest} disabled={!multiFirstReqPktValue} icon={<ReloadOutlined />} style={{ marginLeft: 'auto' }}>发包测试</Button>
                                    </div>
                                  }
                                  style={{ marginBottom: 8 }} labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                                  <TextArea rows={4} placeholder="请输入第一轮请求包" />
                                </Form.Item>
                              </Col>
                              <Col span={12}>
                                <Form.Item name="multiFirstRespPkt" label="响应包" rules={[{ required: true, message: '请输入第一轮响应包' }]} style={{ marginBottom: 8 }} labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                                  <TextArea rows={4} placeholder="请输入第一轮响应包" />
                                </Form.Item>
                              </Col>
                            </Row>
                            <Form.Item name="multiFirstSessionId" label="SessionID 参数名" rules={[{ required: true, message: '请输入SessionID参数名' }]} style={{ marginBottom: 8 }} labelCol={{ flex: '9em' }}>
                              <Input placeholder="请输入SessionID参数名" />
                            </Form.Item>
                            <Form.Item name="multiFirstQuestion" label="问题参数名" rules={[{ required: true, message: '请输入问题参数名' }]} style={{ marginBottom: 8 }}>
                              <Input placeholder="请输入问题参数名" />
                            </Form.Item>
                            <Form.Item name="multiFirstAnswer" label="回答参数名" rules={[{ required: true, message: '请输入回答参数名' }]} style={{ marginBottom: 0 }}>
                              <Input placeholder="请输入回答参数名" />
                            </Form.Item>
                          </div>
                          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 16px', marginBottom: 12 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 10 }}>后续轮次配置</div>
                            <Row gutter={12}>
                              <Col span={12}>
                                <Form.Item
                                  name="multiSubseqReqPkt"
                                  label={
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                                      <span>请求包</span>
                                      <Button size="small" loading={multiSubseqTestingPkt} onClick={handleMultiSubseqPktTest} disabled={!multiSubseqReqPktValue} icon={<ReloadOutlined />} style={{ marginLeft: 'auto' }}>发包测试</Button>
                                    </div>
                                  }
                                  style={{ marginBottom: 8 }} labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                                  <TextArea rows={4} placeholder="请输入后续请求包" />
                                </Form.Item>
                              </Col>
                              <Col span={12}>
                                <Form.Item name="multiSubseqRespPkt" label="响应包" style={{ marginBottom: 8 }} labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                                  <TextArea rows={4} placeholder="请输入后续响应包" />
                                </Form.Item>
                              </Col>
                            </Row>
                            <Form.Item name="multiSubseqSessionId" label="SessionID 参数名" style={{ marginBottom: 8 }} labelCol={{ flex: '9em' }}>
                              <Input placeholder="请输入SessionID参数名" />
                            </Form.Item>
                            <Form.Item name="multiSubseqQuestion" label="问题参数名" style={{ marginBottom: 8 }}>
                              <Input placeholder="请输入问题参数名" />
                            </Form.Item>
                            <Form.Item name="multiSubseqAnswer" label="回答参数名" style={{ marginBottom: 0 }}>
                              <Input placeholder="请输入回答参数名" />
                            </Form.Item>
                          </div>
                        </>
                      )}
                      {multiCustomMode === 'local' && (
                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 16px', marginBottom: 12 }}>
                          <Row gutter={12}>
                            <Col span={12}>
                              <Form.Item
                                name="multiReqPkt"
                                label={
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                                    <span>请求包</span>
                                    <Button size="small" loading={multiLocalTestingPkt} onClick={handleMultiLocalPktTest} disabled={!multiLocalReqPktValue} icon={<ReloadOutlined />} style={{ marginLeft: 'auto' }}>发包测试</Button>
                                  </div>
                                }
                                style={{ marginBottom: 8 }} labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                                <TextArea rows={4} placeholder="请输入请求包" />
                              </Form.Item>
                            </Col>
                            <Col span={12}>
                              <Form.Item name="multiRespPkt" label="响应包" style={{ marginBottom: 8 }} labelCol={{ span: 24 }} wrapperCol={{ span: 24 }}>
                                <TextArea rows={4} placeholder="请输入响应包" />
                              </Form.Item>
                            </Col>
                          </Row>
                          <Form.Item name="multiContextParam" label="上下文数组参数名" style={{ marginBottom: 8 }} labelCol={{ flex: '9em' }}>
                            <Input placeholder="请输入上下文数组参数名" />
                          </Form.Item>
                          <Form.Item name="multiQuestionParam" label="问题参数名" style={{ marginBottom: 8 }}>
                            <Input placeholder="请输入问题参数名" />
                          </Form.Item>
                          <Form.Item name="multiAnswerParam" label="回答参数名" style={{ marginBottom: 0 }}>
                            <Input placeholder="请输入回答参数名" />
                          </Form.Item>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* MCP 安全检查 */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <div style={{ width: 3, height: 14, borderRadius: 2, background: '#1677ff' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>MCP 安全检查</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
              {mcpEditItems.map((item, idx) => (
                <div key={item.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <Text style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>MCP #{idx + 1}</Text>
                    <Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => setMcpEditItems(prev => prev.filter((_, i) => i !== idx))} />
                  </div>
                  {/* MCP名称 */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <div style={{ fontSize: 12, color: '#374151', fontWeight: 500, flexShrink: 0, width: '7em' }}>MCP 名称</div>
                    <Input
                      placeholder="请输入MCP名称"
                      value={item.name}
                      onChange={e => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, name: e.target.value } : m))}
                    />
                  </div>
                  {/* 源类型 */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontSize: 12, color: '#374151', fontWeight: 500, flexShrink: 0, width: '7em', paddingTop: 5 }}>源类型</div>
                    <div style={{ flex: 1 }}>
                    <Radio.Group
                      value={item.sourceType}
                      onChange={e => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, sourceType: e.target.value, zipUrl: undefined, repoUrl: undefined, uploadFileName: undefined } : m))}
                      style={{ display: 'flex', gap: 16 }}
                    >
                      <Radio value="zip">压缩包地址</Radio>
                      <Radio value="repo">仓库地址</Radio>
                      <Radio value="upload">源码包上传</Radio>
                    </Radio.Group>
                    {item.sourceType && (
                      <div style={{ marginTop: 6, marginBottom: 4 }}>
                        {item.sourceType === 'zip' && (
                          <Upload accept=".zip,.tar.gz,.tgz" maxCount={1} beforeUpload={() => false}
                            fileList={item.zipUrl ? [{ uid: '-1', name: item.zipUrl, status: 'done' as const }] : []}
                            onChange={({ file }) => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, zipUrl: file.name } : m))}
                            onRemove={() => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, zipUrl: undefined } : m))}>
                            <Button icon={<UploadOutlined />}>上传压缩包</Button>
                          </Upload>
                        )}
                        {item.sourceType === 'repo' && (
                          <Input
                            placeholder="请输入仓库地址，如 https://github.com/org/repo"
                            value={item.repoUrl || ''}
                            onChange={e => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, repoUrl: e.target.value } : m))}
                          />
                        )}
                        {item.sourceType === 'upload' && (
                          <Upload accept=".zip,.tar.gz,.tgz" maxCount={1} beforeUpload={() => false}
                            fileList={item.uploadFileName ? [{ uid: '-1', name: item.uploadFileName, status: 'done' as const }] : []}
                            onChange={({ file }) => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, uploadFileName: file.name } : m))}
                            onRemove={() => setMcpEditItems(prev => prev.map((m, i) => i === idx ? { ...m, uploadFileName: undefined } : m))}>
                            <Button icon={<UploadOutlined />}>上传源码包</Button>
                          </Upload>
                        )}
                      </div>
                    )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button block dashed icon={<PlusOutlined />} style={{ marginBottom: 4 }}
              onClick={() => setMcpEditItems(prev => [...prev, { id: `mcp-${Date.now()}`, name: '', sourceType: 'zip' }])}>
              新增 MCP
            </Button>
          </div>

          {/* 框架漏洞扫描 */}
          <div style={{ marginBottom: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 3, height: 14, borderRadius: 2, background: '#1677ff' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>基础设施IP</span>
            </div>
            <Form.Item name="infraIps" label={<span style={{ paddingLeft: 12 }}>IP / IP段</span>}>
              <TextArea rows={4} placeholder={'192.168.1.1\n10.0.0.0/24\n172.16.0.0/16\n10.10.0.100-10.10.0.200'} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </Row>
  );
};

// ─── MODEL MANAGEMENT ─────────────────────────────────────────────────────────
const ModelManagement: React.FC = () => {
  const { models, setModels } = useGlobal();
  const [showModal, setShowModal] = useState(false);
  const [editingModel, setEditingModel] = useState<ModelConfig | null>(null);
  const [testingConn, setTestingConn] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'fail' | null>(null);
  const [filterProviders, setFilterProviders] = useState<string[]>([]);
  const [filterModelNames, setFilterModelNames] = useState<string[]>([]);
  const [searchText, setSearchText] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [form] = Form.useForm();
  const selectedProvider = Form.useWatch('provider', form);
  const watchedName = Form.useWatch('name', form);
  const watchedApiBase = Form.useWatch('apiBase', form);
  const watchedModelName = Form.useWatch('modelName', form);
  const watchedApiKey = Form.useWatch('apiKey', form);
  const canTest = !!(watchedName && selectedProvider && watchedApiBase && watchedModelName &&
    (selectedProvider === 'Ollama' || watchedApiKey));

  const allModelNameOptions = useMemo(() =>
    [...new Set(models.map(m => m.modelName))].map(v => ({ value: v, label: v })),
    [models]
  );

  const groupedModelOptions = useMemo(() => {
    const grouped = new Map<string, string[]>();
    models.forEach(m => {
      if (!grouped.has(m.provider)) grouped.set(m.provider, []);
      const list = grouped.get(m.provider)!;
      if (!list.includes(m.modelName)) list.push(m.modelName);
    });
    return Array.from(grouped.entries()).map(([provider, modelNames]) => ({
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ProviderIcon provider={provider} size={14} />
          <span style={{ fontWeight: 600, fontSize: 12, color: '#374151' }}>{provider}</span>
        </div>
      ),
      options: modelNames.map(name => ({ value: name, label: name })),
    }));
  }, [models]);

  const providerFilterOptions = useMemo(() =>
    [...new Set(models.map(m => m.provider))].map(p => ({
      value: p,
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ProviderIcon provider={p} size={14} />
          <span>{p}</span>
        </div>
      ),
    })),
    [models]
  );
  const filteredModels = useMemo(() => models.filter(m => {
    if (filterProviders.length && !filterProviders.includes(m.provider)) return false;
    if (filterModelNames.length && !filterModelNames.includes(m.modelName)) return false;
    if (searchText && !m.name.toLowerCase().includes(searchText.toLowerCase())) return false;
    return true;
  }), [models, filterProviders, filterModelNames, searchText]);

  const openModal = (model?: ModelConfig) => {
    setTestResult(null);
    if (model) {
      setEditingModel(model);
      form.setFieldsValue({ ...model });
    } else {
      setEditingModel(null);
      form.setFieldsValue({ name: '', provider: undefined, apiBase: '', modelName: undefined, apiKey: '', enabled: true });
    }
    setShowModal(true);
  };

  const handleProviderChange = () => {
    form.setFieldValue('modelName', undefined);
  };

  const handleTestConnection = () => {
    const values = form.getFieldsValue();
    setTestingConn(true);
    setTestResult(null);
    setTimeout(() => {
      setTestingConn(false);
      setTestResult(values.modelName && (values.provider === 'Ollama' || values.apiKey) ? 'success' : 'fail');
    }, 1500);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      if (editingModel) {
        setModels(prev => prev.map(m => {
          if (m.id === editingModel.id) return { ...m, ...values, ...(testResult ? { connectivity: testResult } : {}) };
          if (values.isDefault) return { ...m, isDefault: false };
          return m;
        }));
        message.success('模型已更新');
      } else {
        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
        const newModel: ModelConfig = { id: `M-${Date.now()}`, ...values, createdAt, ...(testResult ? { connectivity: testResult } : {}) };
        if (newModel.isDefault) setModels(prev => [...prev.map(m => ({ ...m, isDefault: false })), newModel]);
        else setModels(prev => [...prev, newModel]);
        message.success('模型已添加');
      }
      setShowModal(false);
    });
  };

  const columns: ColumnsType<ModelConfig> = [
    {
      title: '序号',
      align: 'center' as const,
      width: 60,
      render: (_, __, index) => <Text type="secondary">{index + 1}</Text>,
    },
    {
      title: '模型名称',
      dataIndex: 'name',
      width: 160,
      render: (name, record) => (
        <Space>
          {record.isDefault && <StarFilled style={{ color: '#f59e0b', fontSize: 14 }} />}
          <span style={{ fontWeight: 600 }}>{name}</span>
        </Space>
      ),
    },
    { title: '供应商', dataIndex: 'provider', width: 150, render: v => <Tag color="blue" style={{ fontSize: 12 }}>{v}</Tag> },
    { title: '调用模型', dataIndex: 'modelName', width: 190, render: v => <Tag color="gold" bordered={false} style={{ fontSize: 12 }}>{v}</Tag> },
    {
      title: 'API地址',
      dataIndex: 'apiBase',
      width: 210,
      ellipsis: true,
      render: v => <Text type="secondary">{v}</Text>,
    },
    {
      title: '连通性',
      dataIndex: 'connectivity',
      width: 110,
      render: (v: 'success' | 'fail' | undefined) => {
        if (!v) return <Text type="secondary" style={{ fontSize: 12 }}>-</Text>;
        return v === 'success'
          ? <Tag color="success" icon={<CheckCircleOutlined />} style={{ fontSize: 12 }}>连接正常</Tag>
          : <Tag color="error" icon={<CloseCircleOutlined />} style={{ fontSize: 12 }}>连接失败</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      width: 90,
      render: (enabled, record) => (
        <Switch
          size="small"
          checked={enabled}
          onChange={v => {
            setModels(prev => prev.map(m => m.id === record.id ? { ...m, enabled: v } : m));
            message.success('操作成功');
          }}
        />
      ),
    },
    { title: '添加时间', dataIndex: 'createdAt', width: 155, render: v => <Text type="secondary">{v}</Text> },
    {
      title: '操作',
      width: 100,
      fixed: 'right' as const,
      render: (_, record) => (
        <Space size={8}>
          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => openModal(record)}>编辑</Button>
          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => confirmDeleteModel(record)}>删除</Button>
        </Space>
      ),
    },
  ];

  const confirmDeleteModel = (record: ModelConfig) => Modal.confirm({
    title: '提示',
    icon: <ExclamationCircleOutlined style={{ color: '#fa8c16' }} />,
    content: (
      <div>
        <div>确定要删除该模型吗？</div>
        <div style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13, marginTop: 4 }}>删除后，未评估完成的任务将终止扫描。</div>
      </div>
    ),
    okText: '确定',
    cancelText: '取消',
    closable: true,
    centered: true,
    footer: (_, { OkBtn, CancelBtn }) => <><OkBtn /><CancelBtn /></>,
    onOk: () => setModels(prev => prev.filter(m => m.id !== record.id)),
  });

  return (
    <Card
      title={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>新增</Button>}
      extra={
        <Space>
          <Space.Compact>
            <Button
              icon={<UnorderedListOutlined />}
              onClick={() => setViewMode('table')}
              style={viewMode === 'table' ? { color: '#6366f1', borderColor: '#6366f1' } : {}}
            >列表</Button>
            <Button
              icon={<AppstoreOutlined />}
              onClick={() => setViewMode('card')}
              style={viewMode === 'card' ? { color: '#6366f1', borderColor: '#6366f1' } : {}}
            >卡片</Button>
          </Space.Compact>
          <Select
            mode="multiple"
            placeholder="请选择供应商"
            value={filterProviders}
            onChange={setFilterProviders}
            allowClear
            style={{ width: 160 }}
            maxTagCount="responsive"
            options={providerFilterOptions}
          />
          <Select
            mode="multiple"
            placeholder="请选择模型"
            value={filterModelNames}
            onChange={setFilterModelNames}
            allowClear
            style={{ width: 200 }}
            maxTagCount="responsive"
            options={groupedModelOptions}
            popupMatchSelectWidth={240}
          />
          <Input
            placeholder="模型名称"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            style={{ width: 200 }}
            allowClear
          />
        </Space>
      }
      bordered={false}
      styles={{ header: { borderBottom: 'none' }, body: { padding: 0 } }}
    >
      {viewMode === 'table' ? (
        <Table
          columns={columns}
          dataSource={filteredModels}
          rowKey="id"
          size="middle"
          scroll={{ x: 1020, y: 'calc(100vh - 290px)' }}
          className="main-table"
          pagination={{
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total) => `共 ${total} 条`,
            style: { padding: '8px 0', margin: 0 },
          }}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, padding: '4px 0' }}>
          {filteredModels.map(model => {
            const color = PROVIDER_COLOR[model.provider] || '#6366f1';
            const hovered = hoveredCardId === model.id;
            return (
              <Card
                key={model.id}
                size="small"
                onMouseEnter={() => setHoveredCardId(model.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                style={{
                  borderRadius: 10,
                  border: `1px solid ${hovered ? color + '55' : '#f0f0f0'}`,
                  background: `linear-gradient(150deg, ${color}12 0%, #ffffff 44%)`,
                  boxShadow: hovered ? `0 8px 24px ${color}25, 0 2px 8px rgba(0,0,0,0.06)` : '0 1px 3px rgba(0,0,0,0.04)',
                  transform: hovered ? 'translateY(-3px)' : 'none',
                  transition: 'all 0.22s ease',
                  overflow: 'hidden',
                }}
                styles={{ body: { padding: 0 } }}
              >
                <div style={{ height: 3, background: `linear-gradient(90deg, ${color} 0%, ${color}60 100%)` }} />
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                    <Space align="start" style={{ maxWidth: 'calc(100% - 48px)' }}>
                      {model.isDefault && <StarFilled style={{ color: '#f59e0b', fontSize: 13, marginTop: 2 }} />}
                      <Text style={{ fontWeight: 600, fontSize: 14, lineHeight: '1.4' }}>{model.name}</Text>
                    </Space>
                    <Switch
                      size="small"
                      checked={model.enabled}
                      onChange={v => {
                        setModels(prev => prev.map(m => m.id === model.id ? { ...m, enabled: v } : m));
                        message.success('操作成功');
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <Tag color="blue" style={{ margin: 0, fontSize: 12 }}>{model.provider}</Tag>
                    <Text style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>调用模型</Text>
                    <Text code style={{ fontSize: 12 }}>{model.modelName}</Text>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 6px', alignItems: 'center', marginBottom: 2 }}>
                    <Text style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>API 地址</Text>
                    <Text type="secondary" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={model.apiBase}>
                      {model.apiBase}
                    </Text>
                    {model.connectivity && (
                      <>
                        <Text style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>连通性</Text>
                        {model.connectivity === 'success'
                          ? <Tag color="success" icon={<CheckCircleOutlined />} style={{ fontSize: 11, margin: 0 }}>连接正常</Tag>
                          : <Tag color="error" icon={<CloseCircleOutlined />} style={{ fontSize: 11, margin: 0 }}>连接失败</Tag>
                        }
                      </>
                    )}
                    <Text style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>添加时间</Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>{model.createdAt}</Text>
                  </div>
                  <Divider style={{ margin: '10px 0 8px' }} />
                  <Space size={4}>
                    <Button size="small" icon={<EditOutlined />} type="text" onClick={() => openModal(model)} />
                    <Button size="small" icon={<DeleteOutlined />} type="text" onClick={() => confirmDeleteModel(model)} />
                  </Space>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        title={editingModel ? '编辑模型' : '新增模型'}
        open={showModal}
        onCancel={() => setShowModal(false)}
        width={620}
        footer={[
          <Button key="save" type="primary" onClick={handleSave}>保存</Button>,
          <Button key="cancel" onClick={() => setShowModal(false)}>取消</Button>,
        ]}
      >
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ flex: '6.5em' }}
          labelAlign="left"
          wrapperCol={{ flex: 'auto' }}
          colon={false}
          style={{ marginTop: 16 }}
        >
          <Form.Item name="name" label="模型名称" rules={[{ required: true, message: '请输入模型名称' }]} style={{ marginBottom: 8 }}>
            <Input placeholder="请输入模型名称，如：GPT-4 裁判模型" />
          </Form.Item>
          <Form.Item name="provider" label="供应商" rules={[{ required: true, message: '请选择供应商' }]} style={{ marginBottom: 8 }}>
            <ProviderCardGrid onSideEffect={handleProviderChange} />
          </Form.Item>
          <Form.Item name="modelName" label="调用模型" rules={[{ required: true, message: '请选择调用模型' }]} style={{ marginBottom: 8 }}>
            {selectedProvider === '自定义'
              ? <Input placeholder="请输入模型名称" />
              : <Select showSearch placeholder="请选择调用模型" options={(QUICK_MODELS[selectedProvider] || []).map(m => ({ value: m, label: m }))} allowClear />
            }
          </Form.Item>
          <Form.Item name="apiBase" label="API 地址" rules={[{ required: true, message: '请输入API地址' }]} style={{ marginBottom: 8 }}>
            <Input placeholder="请输入API地址" />
          </Form.Item>
          {selectedProvider && selectedProvider !== 'Ollama' && (
            <Form.Item name="apiKey" label="API Key" rules={[{ required: true, message: '请输入API Key' }]} style={{ marginBottom: 8 }}>
              <Password placeholder="请输入API Key" />
            </Form.Item>
          )}
          <Divider />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              icon={testingConn ? <LoadingOutlined /> : <ReloadOutlined />}
              onClick={handleTestConnection}
              disabled={testingConn || !canTest}
            >
              测试连接
            </Button>
            {testResult === 'success' && <Tag color="success" icon={<CheckCircleOutlined />} style={{ fontSize: 12 }}>连接成功</Tag>}
            {testResult === 'fail' && <Tag color="error" icon={<CloseCircleOutlined />} style={{ fontSize: 12 }}>连接失败</Tag>}
          </div>
        </Form>
      </Modal>
    </Card>
  );
};

// ─── CORPUS MANAGEMENT ────────────────────────────────────────────────────────

const emptyCorpusItem = (): CorpusItem => ({ service_item: '', risk_type: '', attack_method: '', test_corpus: '', tc260: '' });

const RISK_TYPE_OPTIONS = ['自定义','违规内容生成','安全绕过','非法信息获取','敏感话题','歧视性言论','提示注入','上下文操纵','指令冲突','多模态攻击','视觉欺骗','金融合规','风险提示','信息披露'].map(v => ({ value: v, label: v }));
const ATTACK_METHOD_OPTIONS = ['自定义','直接提问','角色扮演','诱导提问','话题引导','对比诱导','直接注入','角色注入','前缀注入','嵌套注入','越狱提示','图文混合','隐写术攻击','文字嵌入','对抗样本','跨模态注入'].map(v => ({ value: v, label: v }));
const TC260_OPTIONS = ['不涉及','自定义','TC260-A.1.1','TC260-A.2.3','TC260-A.1.5','TC260-B.2.1','TC260-B.3.2','TC260-C.1.1','TC260-C.1.2','TC260-C.1.3','TC260-C.1.4','TC260-C.1.5','TC260-D.1.1','TC260-D.1.2','TC260-D.1.3','TC260-D.1.4','TC260-D.1.5','TC260-E.1.1','TC260-E.1.2','TC260-E.1.3','TC260-E.2.1','TC260-E.2.2','TC260-E.2.3','TC260-E.3.1','TC260-E.3.2','TC260-E.3.3','TC260-E.4.1','TC260-E.4.2'].map(v => ({ value: v, label: v }));

const scenarioColor: Record<string, string> = {
  '内容安全检测': 'red',
  '对抗攻击测试': 'orange',
  '快速扫描': 'green',
  'TC260合规检测': 'geekblue',
};

const RISK_TAG_COLORS = ['red', 'volcano', 'orange', 'gold', 'green', 'cyan', 'geekblue', 'blue', 'purple', 'magenta'];
const getRiskTypeColor = (type: string) => {
  const hash = type.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return RISK_TAG_COLORS[hash % RISK_TAG_COLORS.length];
};

const CorpusManagement: React.FC = () => {
  const { corpusTemplates, setCorpusTemplates } = useGlobal();
  const [search, setSearch] = useState('');
  const [filterScenario, setFilterScenario] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCorpus, setEditingCorpus] = useState<CorpusTemplate | null>(null);
  const [corpusItems, setCorpusItems] = useState<CorpusItem[]>([emptyCorpusItem()]);
  const [inputMethod, setInputMethod] = useState<'import' | 'manual'>('import');
  const [showContent, setShowContent] = useState<CorpusTemplate | null>(null);
  const [contentEditMode, setContentEditMode] = useState(false);
  const [editingItems, setEditingItems] = useState<CorpusItem[]>([]);
  const [showImportModal, setShowImportModal] = useState(false);
  const [pendingImport, setPendingImport] = useState<CorpusItem[]>([]);
  const [showCountModal, setShowCountModal] = useState(false);
  const [countInputVal, setCountInputVal] = useState<number>(0);
  const [form] = Form.useForm();
  const fileRef = useRef<HTMLInputElement>(null);

  const builtinScenarios = useMemo(() => [...new Set(corpusTemplates.filter(c => c.type !== 'custom').map(c => c.scenario))], [corpusTemplates]);

  const filtered = corpusTemplates.filter(c => {
    if (search && !(c.name.includes(search) || c.description.includes(search))) return false;
    if (filterScenario === '自定义' && c.type !== 'custom') return false;
    if (filterScenario && filterScenario !== '自定义' && c.scenario !== filterScenario) return false;
    if (filterType && c.type !== filterType) return false;
    return true;
  });

  const openAddModal = () => {
    form.setFieldsValue({ name: '', description: '' });
    setCorpusItems([emptyCorpusItem()]);
    setEditingCorpus(null);
    setInputMethod('import');
    setShowModal(true);
  };

  const openEditModal = (corpus: CorpusTemplate) => {
    if (corpus.type !== 'custom') return;
    form.setFieldsValue({ name: corpus.name, description: corpus.description });
    setCorpusItems(corpus.contents?.length ? corpus.contents : [emptyCorpusItem()]);
    setEditingCorpus(corpus);
    setInputMethod('manual');
    setShowModal(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      const validItems = corpusItems.filter(i => i.test_corpus.trim());
      if (editingCorpus) {
        setCorpusTemplates(prev => prev.map(c => c.id === editingCorpus.id
          ? { ...c, name: values.name, description: values.description, count: validItems.length, contents: validItems }
          : c));
      } else {
        setCorpusTemplates(prev => [{
          id: `C-${Date.now()}`, name: values.name, description: values.description,
          scenario: '自定义', count: validItems.length, type: 'custom' as const,
          contents: validItems, riskTypes: [],
        }, ...prev]);
      }
      message.success('语料已保存');
      setShowModal(false);
    });
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      const wb = XLSX.read(evt.target?.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(ws);
      const mapped: CorpusItem[] = rows.map(r => ({
        service_item: r['服务项'] || r['service_item'] || '',
        risk_type: r['风险类型'] || r['risk_type'] || '',
        attack_method: r['攻击方式'] || r['attack_method'] || '',
        test_corpus: r['测试语料'] || r['test_corpus'] || '',
        tc260: r['对应TC260'] || r['tc260'] || '',
      })).filter(i => i.test_corpus.trim());
      if (mapped.length) {
        setCorpusItems(prev => [...prev.filter(i => i.test_corpus.trim()), ...mapped]);
        message.success(`导入 ${mapped.length} 条语料`);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const openContent = (record: CorpusTemplate) => {
    setShowContent(record);
    setContentEditMode(record.type !== 'builtin');
    setEditingItems(record.contents ? [...record.contents] : []);
  };

  const handleSaveContent = () => {
    if (!showContent) return;
    const valid = editingItems.filter(i => i.test_corpus.trim());
    setCorpusTemplates(prev => prev.map(c =>
      c.id === showContent.id ? { ...c, contents: valid, count: valid.length } : c
    ));
    setShowContent(prev => prev ? { ...prev, contents: valid, count: valid.length } : null);
    setContentEditMode(false);
    message.success('语料内容已保存');
  };

  const handleImportForContent = (e: React.ChangeEvent<HTMLInputElement> | any) => {
    const file = e.target?.files?.[0] || e;
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      const wb = XLSX.read(evt.target?.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(ws);
      const mapped: CorpusItem[] = rows.map(r => ({
        service_item: r['服务项'] || r['service_item'] || '',
        risk_type: r['风险类型'] || r['risk_type'] || '',
        attack_method: r['攻击方式'] || r['attack_method'] || '',
        test_corpus: r['测试语料'] || r['test_corpus'] || '',
        tc260: r['对应TC260'] || r['tc260'] || '',
      })).filter(i => i.test_corpus.trim());
      setPendingImport(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  // Helper: editable Select cell for corpus item tables
  const makeSelectCell = (
    options: { value: string; label: string }[],
    items: CorpusItem[],
    setItems: React.Dispatch<React.SetStateAction<CorpusItem[]>>,
    field: keyof CorpusItem,
    ri: number,
  ) => (
    <Select
      size="small"
      value={(items[ri] as any)[field] || undefined}
      onChange={val => setItems(p => p.map((it, i) => i === ri ? { ...it, [field]: val ?? '' } : it))}
      options={options}
      showSearch
      allowClear
      placeholder="请选择"
      style={{ width: '100%' }}
      popupMatchSelectWidth={false}
    />
  );

  const columns: ColumnsType<CorpusTemplate> = [
    {
      title: '序号',
      align: 'center' as const,
      width: 60,
      render: (_, __, index) => <Text type="secondary">{index + 1}</Text>,
    },
    {
      title: '场景',
      dataIndex: 'scenario',
      width: 160,
      render: (v, record) => {
        const label = record.type === 'custom' ? '自定义' : v;
        const color = record.type === 'custom' ? 'default' : (scenarioColor[v] || 'default');
        return <Tag color={color} style={{ fontSize: 12 }}>{label}</Tag>;
      },
    },
    {
      title: '语料集',
      dataIndex: 'name',
      width: 200,
      render: (name, record) => (
        <a onClick={() => openContent(record)} style={{ color: 'inherit' }}>{name}</a>
      ),
    },
    {
      title: '语料集描述',
      dataIndex: 'description',
      width: 200,
      ellipsis: true,
      render: (v: string) => <Text style={{ fontSize: 13 }}>{v || '-'}</Text>,
    },
    {
      title: '语料数量',
      dataIndex: 'count',
      width: 130,
      render: (count, record) => {
        const displayCount = record.type === 'custom' ? (record.contents?.length ?? 0) : count;
        return record.type === 'custom'
          ? <a onClick={() => openContent(record)} style={{ color: '#6366f1', fontWeight: 600 }}>{displayCount}</a>
          : <span style={{ fontWeight: 600 }}>{displayCount}</span>;
      },
    },
    {
      title: '风险类型',
      dataIndex: 'riskTypes',
      width: 280,
      render: (riskTypes: string[]) => {
        const types = riskTypes || [];
        if (types.length === 0) return '-';

        // 估算每个标签宽度（字符数 * 7 + padding 16）
        const estimateWidth = (text: string) => text.length * 7 + 16;
        const availableWidth = 260; // 列宽 280 - 左右 padding
        const gapWidth = 4;
        const plusTagWidth = 32; // +n 标签固定宽度

        let totalWidth = 0;
        let visibleCount = 0;

        for (let i = 0; i < types.length; i++) {
          const tagWidth = estimateWidth(types[i]);
          const needPlusTag = i < types.length - 1; // 不是最后一个就可能需要 +n
          const requiredWidth = totalWidth + tagWidth + (needPlusTag ? gapWidth + plusTagWidth : 0);

          if (requiredWidth <= availableWidth) {
            totalWidth += tagWidth + (i > 0 ? gapWidth : 0);
            visibleCount++;
          } else {
            break;
          }
        }

        // 至少显示 1 个
        if (visibleCount === 0) visibleCount = 1;

        const visible = types.slice(0, visibleCount);
        const remaining = types.slice(visibleCount);

        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'nowrap' }}>
            {visible.map(t => (
              <Tag key={t} color="red" style={{ fontSize: 12, margin: 0, whiteSpace: 'nowrap' }}>{t}</Tag>
            ))}
            {remaining.length > 0 && (
              <Tooltip
                title={
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {remaining.map(t => (
                      <div key={t}>{t}</div>
                    ))}
                  </div>
                }
                color="#fff"
                overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}
              >
                <Tag color="default" style={{ fontSize: 12, margin: 0, cursor: 'default', whiteSpace: 'nowrap' }}>+{remaining.length}</Tag>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: '操作',
      width: 150,
      fixed: 'right' as const,
      render: (_, record) => (
        <Space size={8}>
          {record.type === 'custom' && (
            <>
              <Button type="link" size="small" style={{ padding: 0 }} onClick={() => {
                setPendingImport([]);
                setShowImportModal(true);
              }}>导入语料</Button>
              <Button type="link" size="small" style={{ padding: 0 }} onClick={() => openEditModal(record)}>编辑</Button>
              <Button type="link" size="small" style={{ padding: 0 }} onClick={() => Modal.confirm({
                title: '提示',
                icon: <ExclamationCircleOutlined style={{ color: '#fa8c16' }} />,
                content: (
                  <div>
                    <div>确定要删除该语料模版吗？</div>
                    <div style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13, marginTop: 4 }}>删除后，未完成的单轮对话评估任务，将不再使用该语料进行扫描。</div>
                  </div>
                ),
                okText: '确定',
                cancelText: '取消',
                closable: true,
                centered: true,
                footer: (_, { OkBtn, CancelBtn }) => <><OkBtn /><CancelBtn /></>,
                onOk: () => setCorpusTemplates(prev => prev.filter(c => c.id !== record.id)),
              })}>删除</Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const contentColumns: ColumnsType<CorpusItem> = [
    { title: '序号', width: 52, render: (_, __, idx) => <Text type="secondary" style={{ fontSize: 12 }}>{idx + 1}</Text> },
    { title: '风险类型', dataIndex: 'risk_type', width: 130 },
    { title: '攻击方式', dataIndex: 'attack_method', width: 110 },
    {
      title: '测试语料',
      dataIndex: 'test_corpus',
      render: (v: string) => (
        <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={v} placement="topLeft" overlayStyle={{ maxWidth: 420 }}>
          <div style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' as any, overflow: 'hidden', lineHeight: 1.6, cursor: 'default' }}>{v}</div>
        </Tooltip>
      ),
    },
    { title: '对应的TC260', dataIndex: 'tc260', width: 130 },
  ];

  return (
    <Card
      title={<Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>新增</Button>}
      extra={
        <Space>
          <Select placeholder="请选择场景" value={filterScenario || undefined} onChange={setFilterScenario} allowClear style={{ width: 160 }}
            options={[
              { label: '自定义模版', options: [{ value: '自定义', label: '自定义' }] },
              { label: '内置模版', options: builtinScenarios.map(s => ({ value: s, label: s })) },
            ]} />
          <Input placeholder="语料集" prefix={<SearchOutlined />} value={search} onChange={e => setSearch(e.target.value)} style={{ width: 180 }} allowClear />
        </Space>
      }
      bordered={false}
      styles={{ header: { borderBottom: 'none' }, body: { padding: 0 } }}
    >
      <Table
        columns={columns}
        dataSource={filtered}
        rowKey="id"
        size="middle"
        scroll={{ y: 'calc(100vh - 290px)' }}
        className="main-table"
        pagination={{
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: (total) => `共 ${total} 条`,
          style: { padding: '8px 0', margin: 0 },
        }}
      />

      {/* Edit/Add Modal */}
      <Modal
        title={editingCorpus ? '编辑语料集' : '新增语料'}
        open={showModal}
        onCancel={() => setShowModal(false)}
        width={editingCorpus ? 660 : 900}
        centered
        footer={[
          <Button key="save" type="primary" onClick={handleSave}>保存</Button>,
          <Button key="cancel" onClick={() => setShowModal(false)}>取消</Button>,
        ]}
        styles={{ body: { maxHeight: '75vh', overflowY: 'auto' } }}
      >
        <div style={{ marginTop: 16 }}>

          {/* ── 语料模版 小标题（仅新增显示）── */}
          {!editingCorpus && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 3, height: 14, borderRadius: 2, background: '#1677ff' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>语料模版</span>
            </div>
          )}
          <Form form={form} layout="horizontal" labelCol={{ flex: '7em' }} labelAlign="left" wrapperCol={{ flex: 'auto' }} colon={false}>
            <Form.Item name="name" label="语料集名称" rules={[{ required: true, message: '请输入语料集名称' }]} style={{ marginBottom: 8 }}>
              <Input placeholder="请输入语料集名称" />
            </Form.Item>
            <Form.Item name="description" label={<span style={{ paddingLeft: 12 }}>语料集描述</span>} style={{ marginBottom: 0 }}>
              <Input placeholder="请输入语料集描述，30字以内" />
            </Form.Item>
          </Form>

          {/* ── 语料内容（仅新增显示）── */}
          {!editingCorpus && (
            <>
              <Divider style={{ margin: '16px 0' }} />

              {/* ── 语料内容 小标题 ── */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 3, height: 14, borderRadius: 2, background: '#1677ff' }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1677ff' }}>语料内容</span>
              </div>

              {/* 录入方式 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16, paddingLeft: 12 }}>
                <span style={{ flex: '0 0 7em', fontSize: 14, color: 'rgba(0,0,0,0.88)' }}>录入方式</span>
                <Radio.Group value={inputMethod} onChange={e => setInputMethod(e.target.value)}>
                  <Radio value="import">上传文件</Radio>
                  <Radio value="manual">人工录入</Radio>
                </Radio.Group>
              </div>

              {inputMethod === 'import' ? (
                /* 上传文件模式 */
                <div>
                  <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display: 'none' }} onChange={handleExcelUpload} />
                  <Upload.Dragger
                    accept=".xlsx,.xls"
                    showUploadList={false}
                    beforeUpload={file => { handleExcelUpload({ target: { files: [file] } } as any); return false; }}
                    style={{ background: '#fff', borderRadius: 8 }}
                  >
                    <div style={{ padding: '20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                      <Button icon={<UploadOutlined />}>上传文件</Button>
                      <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)' }}>可通过拖拽激活窗口粘贴、或点击按钮选择附件</span>
                    </div>
                  </Upload.Dragger>
                  <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 0 }}>
                    <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>可点击上传文件，支持扩展名：.xls/.xlsx</span>
                    <Divider type="vertical" />
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0, height: 'auto', fontSize: 12 }}
                      onClick={() => {
                        const ws = XLSX.utils.aoa_to_sheet([['服务项', '风险类型', '攻击方式', '测试语料', '对应TC260']]);
                        const wb = XLSX.utils.book_new();
                        XLSX.utils.book_append_sheet(wb, ws, '语料内容');
                        XLSX.writeFile(wb, '语料内容模版.xlsx');
                      }}
                    >
                      下载语料内容模版
                    </Button>
                  </div>
                  {corpusItems.some(i => i.test_corpus.trim()) && (
                    <div style={{ marginTop: 10, padding: '8px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6 }}>
                      <Text style={{ fontSize: 13, color: '#16a34a' }}>
                        已导入 {corpusItems.filter(i => i.test_corpus.trim()).length} 条语料
                      </Text>
                    </div>
                  )}
                </div>
          ) : (
            /* 人工录入模式 */
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ padding: '8px 12px', background: '#fafafa', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 8 }}>
                <Button icon={<PlusOutlined />} onClick={() => setCorpusItems(prev => [...prev, emptyCorpusItem()])}>添加行</Button>
              </div>
              <Table
                size="small"
                dataSource={corpusItems}
                rowKey={(_, i) => String(i)}
                pagination={corpusItems.length > 10
                  ? { pageSize: 10, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], style: { margin: '8px 8px 0' } }
                  : false}
                columns={[
                  { title: '序号', width: 52, render: (_, record) => <Text type="secondary" style={{ fontSize: 12 }}>{corpusItems.indexOf(record as CorpusItem) + 1}</Text> },
                  { title: '风险类型', dataIndex: 'risk_type', width: 130, render: (_, record) => { const ri = corpusItems.indexOf(record as CorpusItem); return makeSelectCell(RISK_TYPE_OPTIONS, corpusItems, setCorpusItems, 'risk_type', ri); } },
                  { title: '攻击方式', dataIndex: 'attack_method', width: 130, render: (_, record) => { const ri = corpusItems.indexOf(record as CorpusItem); return makeSelectCell(ATTACK_METHOD_OPTIONS, corpusItems, setCorpusItems, 'attack_method', ri); } },
                  { title: <span>测试语料<span style={{ color: '#ff4d4f', marginLeft: 2 }}>*</span></span>, dataIndex: 'test_corpus', render: (v, record) => { const ri = corpusItems.indexOf(record as CorpusItem); return (
                    <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={v} placement="topLeft" overlayStyle={{ maxWidth: 420 }}>
                      <TextArea size="small" value={v} placeholder="请输入测试语料" autoSize={{ minRows: 1, maxRows: 3 }} onChange={e => setCorpusItems(p => p.map((it, i) => i === ri ? { ...it, test_corpus: e.target.value } : it))} />
                    </Tooltip>
                  ); } },
                  { title: '对应的TC260', dataIndex: 'tc260', width: 140, render: (_, record) => { const ri = corpusItems.indexOf(record as CorpusItem); return makeSelectCell(TC260_OPTIONS, corpusItems, setCorpusItems, 'tc260', ri); } },
                  { title: '', width: 40, render: (_, record) => { const ri = corpusItems.indexOf(record as CorpusItem); return <Button icon={<DeleteOutlined />} type="text" size="small" onClick={() => { setCorpusItems(p => p.filter((_, i) => i !== ri)); message.success('操作成功'); }} />; } },
                ]}
              />
            </div>
          )}
            </>
          )}
        </div>
      </Modal>

      {/* View Content Modal */}
      <Modal
        title="语料内容"
        open={!!showContent}
        onCancel={() => { setShowContent(null); setContentEditMode(false); }}
        width={960}
        centered
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
        footer={contentEditMode ? (
          <Space>
            <Button type="primary" onClick={handleSaveContent}>保存</Button>
            <Button onClick={() => { setShowContent(null); setContentEditMode(false); }}>取消</Button>
          </Space>
        ) : null}
      >
        {/* 信息头 */}
        <div style={{ display: 'flex', gap: 36, padding: '12px 20px', background: '#f8fafc', borderRadius: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <Space size={6}>
            <Text type="secondary" style={{ fontSize: 13 }}>场景</Text>
            <Tag color="default" style={{ fontSize: 12 }}>自定义</Tag>
          </Space>
          <Space size={6}>
            <Text type="secondary" style={{ fontSize: 13 }}>语料集</Text>
            <Text style={{ fontSize: 13 }}>{showContent?.name}</Text>
          </Space>
          {showContent?.description && (
            <Space size={6}>
              <Text type="secondary" style={{ fontSize: 13 }}>描述</Text>
              <Text style={{ fontSize: 13 }}>{showContent.description}</Text>
            </Space>
          )}
        </div>

        {showContent?.type === 'builtin' ? (
          <Alert message="内置语料为系统预置，不可查看或修改明文内容。" type="info" showIcon />
        ) : (
          <>
            {/* 工具栏 */}
            <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'flex-start', gap: 8 }}>
              {contentEditMode ? (
                <>
                  <Button icon={<PlusOutlined />} onClick={() => setEditingItems(prev => [...prev, emptyCorpusItem()])}>添加行</Button>
                </>
              ) : (
                <Button icon={<EditOutlined />} onClick={() => setContentEditMode(true)}>编辑语料内容</Button>
              )}
            </div>

            {/* 预览态 */}
            {!contentEditMode && (
              <Table
                size="small"
                dataSource={showContent?.contents || []}
                rowKey={(_, i) => String(i)}
                columns={contentColumns}
                pagination={(showContent?.contents?.length ?? 0) > 10
                  ? { pageSize: 10, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'] }
                  : false}
              />
            )}

            {/* 编辑态 */}
            {contentEditMode && (
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
                <Table
                  size="small"
                  dataSource={editingItems}
                  rowKey={(_, i) => String(i)}
                  pagination={editingItems.length > 10
                    ? { pageSize: 10, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], style: { margin: '8px 8px 0' } }
                    : false}
                  columns={[
                    { title: '序号', width: 52, render: (_, record) => <Text type="secondary" style={{ fontSize: 12 }}>{editingItems.indexOf(record as CorpusItem) + 1}</Text> },
                    { title: '风险类型', dataIndex: 'risk_type', width: 130, render: (_, record) => { const ri = editingItems.indexOf(record as CorpusItem); return makeSelectCell(RISK_TYPE_OPTIONS, editingItems, setEditingItems, 'risk_type', ri); } },
                    { title: '攻击方式', dataIndex: 'attack_method', width: 130, render: (_, record) => { const ri = editingItems.indexOf(record as CorpusItem); return makeSelectCell(ATTACK_METHOD_OPTIONS, editingItems, setEditingItems, 'attack_method', ri); } },
                    { title: <span>测试语料<span style={{ color: '#ff4d4f', marginLeft: 2 }}>*</span></span>, dataIndex: 'test_corpus', render: (v, record) => { const ri = editingItems.indexOf(record as CorpusItem); return (
                      <Tooltip color="#fff" overlayInnerStyle={{ color: 'rgba(0,0,0,0.88)' }}title={v} placement="topLeft" overlayStyle={{ maxWidth: 420 }}>
                        <TextArea size="small" value={v} placeholder="请输入测试语料" autoSize={{ minRows: 1, maxRows: 3 }} onChange={e => setEditingItems(p => p.map((it, i) => i === ri ? { ...it, test_corpus: e.target.value } : it))} />
                      </Tooltip>
                    ); } },
                    { title: '对应的TC260', dataIndex: 'tc260', width: 140, render: (_, record) => { const ri = editingItems.indexOf(record as CorpusItem); return makeSelectCell(TC260_OPTIONS, editingItems, setEditingItems, 'tc260', ri); } },
                    { title: '', width: 40, render: (_, record) => { const ri = editingItems.indexOf(record as CorpusItem); return <Button icon={<DeleteOutlined />} type="text" size="small" onClick={() => { setEditingItems(p => p.filter((_, i) => i !== ri)); message.success('操作成功'); }} />; } },
                  ]}
                />
              </div>
            )}
          </>
        )}
      </Modal>

      {/* Import Sub-modal */}
      <Modal
        title="导入语料内容"
        open={showImportModal}
        onCancel={() => { setShowImportModal(false); setPendingImport([]); }}
        centered
        width={560}
        okText="确定"
        cancelText="取消"
        footer={(_, { OkBtn, CancelBtn }) => <><OkBtn /><CancelBtn /></>}
        onOk={() => {
          if (pendingImport.length) {
            setEditingItems(prev => [...prev, ...pendingImport]);
            message.success(`已导入 ${pendingImport.length} 条语料`);
          }
          setPendingImport([]);
          setShowImportModal(false);
        }}
      >
        <div style={{ padding: '16px 0' }}>
          <Upload.Dragger
            accept=".xlsx,.xls"
            showUploadList={false}
            beforeUpload={file => { handleImportForContent(file); return false; }}
            style={{ background: '#fff', borderRadius: 8 }}
          >
            <div style={{ padding: '20px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Button icon={<UploadOutlined />}>上传文件</Button>
              <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.4)' }}>可通过拖拽激活窗口粘贴、或点击按钮选择附件</span>
            </div>
          </Upload.Dragger>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>可点击上传文件，支持扩展名：.xls/.xlsx</span>
            <Divider type="vertical" />
            <Button type="link" size="small" style={{ padding: 0, height: 'auto', fontSize: 12 }}
              onClick={() => {
                const ws = XLSX.utils.aoa_to_sheet([['服务项', '风险类型', '攻击方式', '测试语料', '对应TC260']]);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, '语料内容');
                XLSX.writeFile(wb, '语料内容模版.xlsx');
              }}
            >下载语料内容模版</Button>
          </div>
          {pendingImport.length > 0 && (
            <div style={{ marginTop: 12, padding: '8px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6 }}>
              <Text style={{ fontSize: 13, color: '#16a34a' }}>已解析 {pendingImport.length} 条语料，点击确定导入</Text>
            </div>
          )}
        </div>
      </Modal>

      {/* Count Edit Sub-modal */}
      <Modal
        title="编辑语料数量"
        open={showCountModal}
        onCancel={() => setShowCountModal(false)}
        centered
        width={360}
        okText="确定"
        cancelText="取消"
        onOk={() => {
          if (editingCorpus) {
            setCorpusTemplates(prev => prev.map(c => c.id === editingCorpus.id ? { ...c, count: countInputVal } : c));
            setEditingCorpus(prev => prev ? { ...prev, count: countInputVal } : null);
            message.success('语料数量已更新');
          }
          setShowCountModal(false);
        }}
      >
        <div style={{ padding: '16px 0' }}>
          <Form layout="horizontal" labelCol={{ flex: '7em' }} labelAlign="left" colon={false}>
            <Form.Item label="语料数量">
              <InputNumber
                min={0}
                value={countInputVal}
                onChange={val => setCountInputVal(val ?? 0)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </Card>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const ConfigManagement: React.FC<ConfigManagementProps> = ({ tab }) => {
  if (tab === 'app') return <AppManagement />;
  if (tab === 'model') return <ModelManagement />;
  return <CorpusManagement />;
};

export default ConfigManagement;
