
import React, { useEffect, useState } from 'react';
import {
  Card, Table, Tag, Button, Space, Row, Col, Typography, Badge, Tooltip,
  Modal, Form, Input, Select, message, Descriptions, Alert,
} from 'antd';
import {
  PlusOutlined, SendOutlined, MoreOutlined, ThunderboltOutlined,
  HddOutlined, SafetyCertificateOutlined, InfoCircleOutlined,
  CheckCircleOutlined, SyncOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { HardeningPolicy } from '../types';

const { Title, Text, Paragraph } = Typography;

const Hardening: React.FC = () => {
  const [policies, setPolicies] = useState<HardeningPolicy[]>([
    { id: 'HP-01', name: 'Prompt 越狱防御拦截层', type: 'Prompt', status: 'Deployed', target: '客服助手 Agent' },
    { id: 'HP-02', name: 'RAG 检索内容敏感过滤', type: 'RAG', status: 'Testing', target: '内部知识库' },
    { id: 'HP-03', name: '高频 API 调用速率限制', type: 'Skill', status: 'Draft', target: '所有应用' },
  ]);

  useEffect(() => {
    const stored = localStorage.getItem('hardening_policies');
    if (stored) {
      try {
        const parsed: any[] = JSON.parse(stored);
        const formatted: HardeningPolicy[] = parsed.map(p => ({ id: p.id, name: p.name, type: p.type, status: p.status, target: p.app || p.target }));
        setPolicies(prev => {
          const newItems = formatted.filter(n => !prev.some(p => p.id === n.id));
          return [...newItems, ...prev];
        });
      } catch (e) {}
    }
  }, []);

  const handlePush = (policy: HardeningPolicy) => {
    message.success(`策略「${policy.name}」已推送至目标节点`);
    setPolicies(prev => prev.map(p => p.id === policy.id ? { ...p, status: 'Deployed' } : p));
  };

  const statusMap: Record<string, { color: string; label: string; icon?: React.ReactNode }> = {
    Deployed: { color: 'success', label: '已生效', icon: <CheckCircleOutlined /> },
    Testing: { color: 'warning', label: '测试中', icon: <SyncOutlined spin /> },
    Draft: { color: 'default', label: '草稿' },
  };

  const typeColor: Record<string, string> = { Prompt: 'blue', RAG: 'green', Skill: 'orange' };

  const columns: ColumnsType<HardeningPolicy> = [
    {
      title: '策略名称',
      dataIndex: 'name',
      render: (name, record) => (
        <Space>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: record.type === 'Prompt' ? '#eef2ff' : '#f0fdf4',
            color: record.type === 'Prompt' ? '#6366f1' : '#10b981',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ThunderboltOutlined />
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{name}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>应用于: {record.target} · {record.id}</Text>
          </div>
        </Space>
      ),
    },
    { title: '类型', dataIndex: 'type', width: 90, render: v => <Tag color={typeColor[v] || 'default'} style={{ fontSize: 12 }}>{v}</Tag> },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: v => <Tag color={statusMap[v]?.color} icon={statusMap[v]?.icon} style={{ fontSize: 12 }}>{statusMap[v]?.label || v}</Tag>,
    },
    {
      title: '操作',
      width: 100,
      render: (_, record) => (
        <Button
          icon={<SendOutlined />}
          size="small"
          onClick={() => handlePush(record)}
          disabled={record.status === 'Deployed'}
        >
          推送
        </Button>
      ),
    },
  ];

  const nodes = [
    { name: 'API Gateway - HK', status: 'Online', icon: <HddOutlined /> },
    { name: 'Security Guard - BJ', status: 'Online', icon: <SafetyCertificateOutlined /> },
    { name: 'App Backend - Cluster', status: 'Offline', icon: <HddOutlined /> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #4338ca 0%, #1e1b4b 100%)',
        borderRadius: 16, padding: '32px 40px', color: '#fff', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Title level={2} style={{ color: '#fff', margin: 0, marginBottom: 8 }}>安全加固中心</Title>
          <Paragraph style={{ color: 'rgba(255,255,255,0.75)', margin: '0 0 24px', maxWidth: 500 }}>
            基于评估结果，自动生成适配您业务场景的加固策略。一键推送到网关、护栏或应用后端，实现安全闭环。
          </Paragraph>
          <Space>
            <Button size="large" style={{ background: '#fff', color: '#4338ca', border: 'none', fontWeight: 600 }} icon={<SendOutlined />}>同步推送配置</Button>
            <Button size="large" ghost style={{ borderColor: 'rgba(255,255,255,0.3)' }}>查看推送日志</Button>
          </Space>
        </div>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'rgba(99,102,241,0.2)', borderRadius: '50%', filter: 'blur(60px)' }} />
      </div>

      <Row gutter={16}>
        {/* Policy Table */}
        <Col flex="1">
          <Card
            title={<Title level={5} style={{ margin: 0 }}>当前加固策略</Title>}
            extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('请从任务中心生成加固策略')}>新增策略</Button>}
            bordered={false}
          >
            <Table
              columns={columns}
              dataSource={policies}
              rowKey="id"
              size="middle"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </Col>

        {/* Push Nodes */}
        <Col style={{ width: 280, flexShrink: 0 }}>
          <Card
            title={
              <Space>
                推送目标节点
                <Tooltip title="将加固策略推送至以下已注册的目标节点">
                  <InfoCircleOutlined style={{ color: '#94a3b8' }} />
                </Tooltip>
              </Space>
            }
            bordered={false}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {nodes.map(node => (
                <div key={node.name} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', border: '1px solid #f0f0f0', borderRadius: 10, cursor: 'pointer',
                  transition: 'background 0.2s',
                }}>
                  <Space>
                    <div style={{ width: 32, height: 32, background: '#f8fafc', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                      {node.icon}
                    </div>
                    <Text style={{ fontSize: 13 }}>{node.name}</Text>
                  </Space>
                  <Badge status={node.status === 'Online' ? 'success' : 'default'} text={node.status === 'Online' ? '在线' : '离线'} style={{ fontSize: 12 }} />
                </div>
              ))}
            </div>
            <Button
              block
              dashed
              style={{ marginTop: 16, borderRadius: 10 }}
              icon={<PlusOutlined />}
              onClick={() => message.info('配置新节点')}
            >
              配置新节点
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Hardening;
